// "Servidor de bolso" da edição SEM SERVIDOR: responde às MESMAS rotas /api/crm do servidor, só que dentro do
// navegador, chamando os serviços do núcleo direto sobre o Firestore (via web/adapter.ts). Entra no lugar do `fetch`
// do cliente da interface (crm-ui `createCrmClient({ fetch })`), então as telas não mudam.
//
// As checagens daqui (papel, login recente, e-mail confirmado) servem para mostrar a mensagem certa na tela; quem
// garante de verdade é a regra do Firestore (firebase/firestore.rules), que roda nos servidores do Google.
import type * as Web from 'firebase/firestore'
import type { Firestore } from 'firebase-admin/firestore'
import type { Channel, DealStatus, Edition } from '@gl12/crm-contract'
import { assertRecentLogin, RECENT_LOGIN_MAX_AGE_SEC } from '../auth.js'
import { contactsService } from '../contacts.js'
import { companyAllowed, type Ctx, type CrmDeps } from '../context.js'
import { buildDashboard } from '../dashboard.js'
import { dealsService } from '../deals.js'
import { PRIVATE_COMPANIES, type FixedCompany } from '../editions.js'
import { importService } from '../importer.js'
import { assertCan, assertRole, isRole, resolveActor } from '../permissions.js'
import { pipelinesService } from '../pipelines.js'
import { auditEntry, crmRepo, freeAuditDocId, mapFirestoreError } from '../repo.js'
import { buildSession, getSettings, patchSettings } from '../settings.js'
import { suggestionsService } from '../suggestions.js'
import { tasksService } from '../tasks.js'
import { AUDIT_COLLECTION, CrmError, USERS_COLLECTION, type AuthenticatedUser, type Role } from '../types.js'
import { parseContentSource, parseInviteAccept } from '../validate.js'
import { webFirestore, type WebSdk } from './adapter.js'
import { MEMBERS, localAcceptInvite, localCreateCompany, localListCompanies, localPreviewInvite, localTeamService, membersDirectory } from './team-local.js'

/** Usuário logado no Firebase Authentication (lido do token atual). */
export type LocalAuthUser = {
  uid: string
  email: string | null
  emailVerified: boolean
  displayName: string | null
  /** segundos (epoch) do último login com senha (claim auth_time) */
  authTime?: number
}

export type LocalApiOptions = {
  /** Funções do SDK web do Firebase (`import * as sdk from 'firebase/firestore'`). */
  sdk: WebSdk
  /** Instância do Firestore (SDK web) já ligada ao projeto. */
  firestore: Web.Firestore
  /** Usuário logado agora (null = ninguém). */
  currentUser: () => Promise<LocalAuthUser | null>
  edition: Edition
  fixedCompanies?: Readonly<Record<string, FixedCompany>>
  now?: () => Date
  /** Itens por lote de gravação (padrão 3; ver docs/CRM_SEM_SERVIDOR.md — limite de consultas da regra por lote). */
  maxItemsPerBatch?: number
  /**
   * Prazo do "login recente" checado AQUI para pedir a senha (padrão 600 s). Só pode ser MENOR que o da regra do
   * Firestore (600 s), nunca maior: valores fora de 1–600 são ignorados. Os testes e2e usam um prazo curto.
   */
  recentLoginMaxAgeSec?: number
  /** Relógio real para o login recente (testes). */
  wallClockMs?: () => number
  /** Erros inesperados (o site manda para o console). */
  onError?: (e: unknown) => void
  /** Respostas de erro esperadas (4xx), para diagnóstico no emulador. */
  onRefused?: (method: string, path: string, status: number, message: string) => void
}

type Req = { method: string; path: string; query: URLSearchParams; body: unknown; companyHeader?: string }
type Res = { status: number; body?: unknown }
type Handler = (req: Req, params: Record<string, string>) => Promise<Res>

const json = (body: unknown, status = 200): Res => ({ status, body })
const noContent: Res = { status: 204 }

export function createLocalApi(opts: LocalApiOptions) {
  const db: Firestore = webFirestore(opts.sdk, opts.firestore)
  const now = opts.now ?? (() => new Date())
  const wallClock = opts.wallClockMs ?? Date.now
  const maxItemsPerBatch = opts.maxItemsPerBatch ?? 3
  const ext = { sdk: opts.sdk, maxItemsPerBatch }
  const fixedCompanies = opts.edition === 'privado' ? opts.fixedCompanies ?? PRIVATE_COMPANIES : null
  const allowed = companyAllowed({ fixedCompanies })
  const sdk = opts.sdk
  const fs = opts.firestore

  // Perfil + papéis por empresa: guardados por alguns segundos (cada leitura conta na cota grátis do dia).
  let cache: { uid: string; authTime?: number; at: number; value: { user: AuthenticatedUser; deps: CrmDeps } } | null = null
  const CACHE_MS = 20_000
  const forget = () => { cache = null }

  async function identify(): Promise<{ user: AuthenticatedUser; deps: CrmDeps }> {
    const me = await opts.currentUser()
    if (!me) throw new CrmError(401, 'Não autenticado.')
    if (cache && cache.uid === me.uid && cache.authTime === me.authTime && wallClock() - cache.at < CACHE_MS) {
      // e-mail confirmado agora? relê (barato e raro)
      if (cache.value.user.emailVerified === me.emailVerified) return cache.value
    }
    const profileRef = sdk.doc(fs, USERS_COLLECTION, me.uid)
    let profile = (await sdk.getDoc(profileRef)).data() as Record<string, unknown> | undefined
    if (!profile) {
      // Primeiro acesso: cria o próprio perfil (a regra só deixa gravar nome e data).
      const fresh = { ...(me.displayName ? { displayName: me.displayName.slice(0, 120) } : {}), createdAt: now().toISOString() }
      await sdk.setDoc(profileRef, fresh)
      profile = fresh
    }
    // "Sair de todos os aparelhos": login anterior ao encerramento não vale mais (a regra também recusa).
    const revokedAt = profile.sessionsRevokedAt as { toMillis?: () => number } | undefined
    if (revokedAt?.toMillis && !(typeof me.authTime === 'number' && me.authTime * 1000 > revokedAt.toMillis()))
      throw new CrmError(401, 'Sua sessão foi encerrada. Entre de novo para continuar.')
    const exempt = profile.emailExempt === true
    if (!me.emailVerified && !exempt)
      throw new CrmError(403, 'Confirme o seu e-mail para usar o CRM. Abra o link que enviamos e depois entre de novo.', { code: 'email_not_verified' })
    const ms = await sdk.getDocs(sdk.query(sdk.collection(fs, MEMBERS), sdk.where('uid', '==', me.uid)))
    const companyRoles: Record<string, Role> = {}
    for (const d of ms.docs) {
      const m = d.data()
      if (typeof m.companyId === 'string' && isRole(m.role) && d.id === `${m.companyId}_${me.uid}`) companyRoles[m.companyId] = m.role
    }
    const user: AuthenticatedUser = {
      uid: me.uid,
      email: me.email ? me.email.toLowerCase() : null,
      emailVerified: me.emailVerified,
      ...(typeof me.authTime === 'number' ? { authTime: me.authTime } : {}),
      displayName: typeof profile.displayName === 'string' && profile.displayName ? profile.displayName : me.displayName,
      companyRoles,
    }
    const deps: CrmDeps = {
      db,
      edition: opts.edition,
      now,
      fixedCompanies,
      platformAdminUids: new Set(opts.edition === 'universal' && profile.platformAdmin === true ? [me.uid] : []),
      emailVerificationExemptUids: new Set(exempt ? [me.uid] : []),
      people: membersDirectory(db),
      serverless: true,
    }
    cache = { uid: me.uid, authTime: me.authTime, at: wallClock(), value: { user, deps } }
    return cache.value
  }

  const maxAge = opts.recentLoginMaxAgeSec && opts.recentLoginMaxAgeSec >= 1 && opts.recentLoginMaxAgeSec <= RECENT_LOGIN_MAX_AGE_SEC ? opts.recentLoginMaxAgeSec : RECENT_LOGIN_MAX_AGE_SEC
  const recent = (user: AuthenticatedUser) => assertRecentLogin(user, maxAge, wallClock())

  async function ctxOf(req: Req): Promise<Ctx> {
    const { user, deps } = await identify()
    const actor = resolveActor(user, req.companyHeader, allowed)
    return { ...deps, user, actor, repo: crmRepo(db, actor, now, { maxItemsPerBatch }) }
  }
  const qs = (q: URLSearchParams, k: string) => q.get(k) ?? undefined
  const num = (q: URLSearchParams, k: string) => { const v = q.get(k); return v !== null && /^\d{1,4}$/.test(v) ? Number(v) : undefined }

  /** Auditoria "livre" (sem documento): sair dos aparelhos. */
  async function freeAudit(user: AuthenticatedUser, companyId: string, collection: 'crm_sessions', docId: string, after: Record<string, unknown>) {
    const entry = { ...auditEntry({ uid: user.uid, companyId }, now(), { action: 'update', collection, docId, before: null, after }), ts: sdk.serverTimestamp() }
    await sdk.setDoc(sdk.doc(fs, AUDIT_COLLECTION, freeAuditDocId()), entry)
  }

  const routes: Array<[string, RegExp, Handler]> = []
  const on = (method: string, pattern: string, h: Handler) => {
    const re = new RegExp('^' + pattern.replace(/:([a-zA-Z]+)/g, '(?<$1>[^/]+)') + '/?$')
    routes.push([method, re, h])
  }

  /* ---------- sem empresa ---------- */
  on('GET', '/session', async () => { const { user, deps } = await identify(); return json(await buildSession(deps, user)) })
  on('POST', '/session/revoke', async () => {
    const { user } = await identify()
    recent(user)
    // auditoria ANTES (se falhar, nada é encerrado)
    for (const companyId of Object.keys(user.companyRoles).filter(allowed)) await freeAudit(user, companyId, 'crm_sessions', user.uid, { revokedAllDevices: true })
    await sdk.updateDoc(sdk.doc(fs, USERS_COLLECTION, user.uid), { sessionsRevokedAt: sdk.serverTimestamp() })
    forget()
    return noContent
  })
  on('GET', '/invites/:code', async (_r, p) => { const { user, deps } = await identify(); return json(await localPreviewInvite(deps, user, p.code)) })
  on('POST', '/invites/:code/accept', async (req, p) => {
    const input = parseInviteAccept(req.body)
    const { user, deps } = await identify()
    const out = await localAcceptInvite(deps, user, p.code, input, ext)
    if (input.displayName) await sdk.updateDoc(sdk.doc(fs, USERS_COLLECTION, user.uid), { displayName: input.displayName }).catch((e) => opts.onError?.(e))
    forget()
    return json(out)
  })
  on('GET', '/platform/companies', async () => { const { user, deps } = await identify(); return json({ items: await localListCompanies(deps, user) }) })
  on('POST', '/platform/companies', async (req) => {
    const { user, deps } = await identify()
    if (deps.platformAdminUids.has(user.uid)) recent(user)
    return json(await localCreateCompany(deps, user, req.body, ext), 201)
  })

  /* ---------- contatos ---------- */
  on('GET', '/contacts', async (req) => {
    const q = req.query
    return json(await contactsService(await ctxOf(req)).list({ q: qs(q, 'q'), tag: qs(q, 'tag'), ownerId: qs(q, 'ownerId'), channel: qs(q, 'channel') as Channel | undefined, contentSourceId: qs(q, 'contentSourceId'), limit: num(q, 'limit'), after: qs(q, 'after') }))
  })
  on('POST', '/contacts/import/preview', async (req) => json(await importService(await ctxOf(req)).preview(req.body)))
  on('POST', '/contacts/import/commit', async (req) => json(await importService(await ctxOf(req)).commit(req.body)))
  on('POST', '/contacts', async (req) => json(await contactsService(await ctxOf(req)).create(req.body), 201))
  on('GET', '/contacts/:id', async (req, p) => json(await contactsService(await ctxOf(req)).get(p.id)))
  on('PATCH', '/contacts/:id', async (req, p) => json(await contactsService(await ctxOf(req)).update(p.id, req.body)))
  on('DELETE', '/contacts/:id', async (req, p) => {
    const ctx = await ctxOf(req)
    assertRole(ctx.actor, 'admin')
    recent(ctx.user)
    await contactsService(ctx).erase(p.id)
    return noContent
  })
  on('GET', '/contacts/:id/export', async (req, p) => {
    const ctx = await ctxOf(req)
    assertRole(ctx.actor, 'admin', 'gestor')
    recent(ctx.user)
    return json(await contactsService(ctx).exportData(p.id))
  })
  on('GET', '/contacts/:id/activities', async (req, p) => json({ items: await contactsService(await ctxOf(req)).listActivities(p.id) }))
  on('POST', '/contacts/:id/activities', async (req, p) => json(await contactsService(await ctxOf(req)).addActivity(p.id, req.body), 201))

  /* ---------- origem por vídeo/post ---------- */
  on('GET', '/content-sources', async (req) => {
    const rows = await (await ctxOf(req)).repo.list('crm_content_sources', 200)
    return json({ items: rows.sort((a, b) => String(a.name).localeCompare(String(b.name), 'pt-BR')) })
  })
  on('POST', '/content-sources', async (req) => {
    const ctx = await ctxOf(req)
    assertCan(ctx.actor, 'crm_content_sources', 'write')
    return json(await ctx.repo.create('crm_content_sources', parseContentSource(req.body)), 201)
  })
  on('PATCH', '/content-sources/:id', async (req, p) => {
    const ctx = await ctxOf(req)
    assertCan(ctx.actor, 'crm_content_sources', 'write')
    const current = await ctx.repo.get('crm_content_sources', p.id)
    const body = typeof req.body === 'object' && req.body !== null ? req.body : {}
    const next = parseContentSource({ ...current, ...body })
    return json(await ctx.repo.update('crm_content_sources', p.id, next, { unset: ['url', 'publishedAt'].filter((k) => !(k in next)) }))
  })

  /* ---------- funil ---------- */
  on('GET', '/pipelines', async (req) => json({ items: await pipelinesService(await ctxOf(req)).list() }))
  on('POST', '/pipelines', async (req) => json(await pipelinesService(await ctxOf(req)).create(req.body), 201))
  on('PUT', '/pipelines/:id', async (req, p) => json(await pipelinesService(await ctxOf(req)).replace(p.id, req.body)))

  on('GET', '/deals', async (req) => {
    const q = req.query
    return json(await dealsService(await ctxOf(req)).list({ pipelineId: qs(q, 'pipelineId'), stageId: qs(q, 'stageId'), status: qs(q, 'status') as DealStatus | undefined, ownerId: qs(q, 'ownerId'), contactId: qs(q, 'contactId'), limit: num(q, 'limit'), after: qs(q, 'after') }))
  })
  on('POST', '/deals', async (req) => json(await dealsService(await ctxOf(req)).create(req.body), 201))
  on('GET', '/deals/:id', async (req, p) => json(await dealsService(await ctxOf(req)).get(p.id)))
  on('PATCH', '/deals/:id/stage', async (req, p) => json(await dealsService(await ctxOf(req)).changeStage(p.id, req.body)))
  on('PATCH', '/deals/:id', async (req, p) => json(await dealsService(await ctxOf(req)).update(p.id, req.body)))
  on('DELETE', '/deals/:id', async (req, p) => { await dealsService(await ctxOf(req)).remove(p.id); return noContent })

  /* ---------- tarefas e próxima melhor ação ---------- */
  on('GET', '/tasks', async (req) => {
    const q = req.query
    return json({ items: await tasksService(await ctxOf(req)).list({ scope: qs(q, 'scope'), ownerId: qs(q, 'ownerId'), contactId: qs(q, 'contactId'), dealId: qs(q, 'dealId') }) })
  })
  on('POST', '/tasks', async (req) => json(await tasksService(await ctxOf(req)).create(req.body), 201))
  on('PATCH', '/tasks/:id', async (req, p) => json(await tasksService(await ctxOf(req)).update(p.id, req.body)))
  on('DELETE', '/tasks/:id', async (req, p) => { await tasksService(await ctxOf(req)).remove(p.id); return noContent })
  on('GET', '/suggestions', async (req) => json({ items: await suggestionsService(await ctxOf(req)).list() }))
  on('PATCH', '/suggestions/:key', async (req, p) => json(await suggestionsService(await ctxOf(req)).decide(p.key, req.body)))

  /* ---------- painel, configurações, equipe, auditoria ---------- */
  on('GET', '/dashboard', async (req) => json(await buildDashboard(await ctxOf(req))))
  on('GET', '/settings', async (req) => json(await getSettings(await ctxOf(req))))
  on('PATCH', '/settings', async (req) => {
    const ctx = await ctxOf(req)
    assertCan(ctx.actor, 'crm_settings', 'write')
    if (typeof req.body === 'object' && req.body !== null && 'branding' in req.body && ctx.edition === 'universal') recent(ctx.user)
    return json(await patchSettings(ctx, req.body))
  })
  on('GET', '/members', async (req) => json({ items: await localTeamService(await ctxOf(req), ext).listMembers() }))
  on('POST', '/members/invite', async (req) => {
    const ctx = await ctxOf(req)
    assertRole(ctx.actor, 'admin')
    recent(ctx.user)
    return json(await localTeamService(ctx, ext).createInvite(req.body), 201)
  })
  on('PATCH', '/members/:uid', async (req, p) => {
    const ctx = await ctxOf(req)
    assertRole(ctx.actor, 'admin')
    recent(ctx.user)
    const out = await localTeamService(ctx, ext).changeRole(p.uid, req.body)
    forget()
    return json(out)
  })
  on('DELETE', '/members/:uid', async (req, p) => {
    const ctx = await ctxOf(req)
    assertRole(ctx.actor, 'admin')
    recent(ctx.user)
    await localTeamService(ctx, ext).removeMember(p.uid)
    forget()
    return noContent
  })
  on('GET', '/invites', async (req) => json({ items: await localTeamService(await ctxOf(req), ext).listInvites() }))
  on('DELETE', '/invites/:id', async (req, p) => { await localTeamService(await ctxOf(req), ext).revokeInvite(p.id); return noContent })

  // Auditoria: ordenada pela hora do SERVIDOR (`ts`), que a regra garante; a hora exibida vem dela.
  on('GET', '/audit', async (req) => {
    const ctx = await ctxOf(req)
    assertRole(ctx.actor, 'admin')
    const limit = Math.min(Math.max(1, num(req.query, 'limit') ?? 50), 200)
    const constraints: Web.QueryConstraint[] = [sdk.where('companyId', '==', ctx.actor.companyId), sdk.orderBy('ts', 'desc'), sdk.orderBy(sdk.documentId(), 'desc')]
    const after = qs(req.query, 'after')
    if (after) {
      const sep = after.indexOf('|')
      const ms = Number(after.slice(0, sep))
      if (sep < 1 || !Number.isFinite(ms)) throw new CrmError(400, 'Cursor inválido.')
      constraints.push(sdk.startAfter(sdk.Timestamp.fromMillis(ms), after.slice(sep + 1)))
    }
    const snap = await sdk.getDocs(sdk.query(sdk.collection(fs, AUDIT_COLLECTION), ...constraints, sdk.limit(limit + 1)))
    const docs = snap.docs.slice(0, limit)
    const items = docs.map((d) => {
      const { ts, ...rest } = d.data() as Record<string, unknown> & { ts?: Web.Timestamp }
      return { id: d.id, ...rest, at: ts ? ts.toDate().toISOString() : String(rest.at ?? '') }
    })
    const last = docs[docs.length - 1]
    const lastTs = last?.get('ts') as Web.Timestamp | undefined
    return json({ items, next: snap.size > limit && last && lastTs ? `${lastTs.toMillis()}|${last.id}` : null })
  })

  async function handle(req: Req): Promise<Res> {
    for (const [method, re, h] of routes) {
      if (method !== req.method) continue
      const m = re.exec(req.path)
      if (!m) continue
      const params: Record<string, string> = {}
      for (const [k, v] of Object.entries(m.groups ?? {})) params[k] = decodeURIComponent(v)
      try {
        return await h(req, params)
      } catch (e) {
        let err = e
        if (!(err instanceof CrmError)) {
          try { mapFirestoreError(err) } catch (mapped) { err = mapped }
        }
        if (err instanceof CrmError) {
          opts.onRefused?.(req.method, req.path, err.status, err.message)
          return json({ error: err.message, ...(err.extra ?? {}) }, err.status)
        }
        opts.onError?.(e)
        return json({ error: 'Erro interno.' }, 500)
      }
    }
    return json({ error: 'Rota não encontrada.' }, 404)
  }

  /** `fetch` para o cliente da interface: recebe URLs ".../api/crm/..." e responde aqui mesmo. */
  const localFetch = async (input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://crm.local')
    const path = url.pathname.replace(/^.*?\/api\/crm(?=\/|$)/, '') || '/'
    const headers = new Headers(init.headers)
    let body: unknown
    if (typeof init.body === 'string' && init.body) {
      try { body = JSON.parse(init.body) } catch { return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400 }) }
    }
    const res = await handle({ method: (init.method ?? 'GET').toUpperCase(), path, query: url.searchParams, body, companyHeader: headers.get('x-company-id') ?? undefined })
    if (res.status === 204) return new Response(null, { status: 204 })
    return new Response(JSON.stringify(res.body ?? null), { status: res.status, headers: { 'Content-Type': 'application/json' } })
  }

  return { fetch: localFetch, handle, forget }
}
