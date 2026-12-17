import express, { Router, type NextFunction, type Request, type RequestHandler, type Response } from 'express'
import type { Auth } from 'firebase-admin/auth'
import type { Firestore } from 'firebase-admin/firestore'
import type { Channel, DealStatus, Edition } from '@gl12/crm-contract'
import { assertRecentLogin, createRequireAuth, RECENT_LOGIN_MAX_AGE_SEC } from './auth.js'
import { contactsService } from './contacts.js'
import { companyAllowed, type Ctx, type CrmDeps } from './context.js'
import { buildDashboard } from './dashboard.js'
import { dealsService } from './deals.js'
import { PRIVATE_COMPANIES, type FixedCompany } from './editions.js'
import { crmErrorHandler, rateLimiter } from './http.js'
import { importService } from './importer.js'
import { assertCan, assertRole, resolveActor } from './permissions.js'
import { logError } from './log.js'
import { pipelinesService } from './pipelines.js'
import { createCompany, listCompanies } from './platform.js'
import { auditEntry, crmRepo } from './repo.js'
import { getSettings, patchSettings, buildSession } from './settings.js'
import { suggestionsService } from './suggestions.js'
import { tasksService } from './tasks.js'
import { acceptInvite, previewInvite, teamService } from './team.js'
import { AUDIT_COLLECTION, CrmError } from './types.js'
import { parseContentSource, parseInviteAccept } from './validate.js'

export type CrmRouterOptions = {
  db: Firestore
  edition: Edition
  /** Firebase Admin Auth: valida o ID token (com checagem de revogação). Obrigatório se `authenticate` não for passado. */
  auth?: Auth
  /** Substitui a autenticação (só em testes). Precisa preencher `req.user`. */
  authenticate?: RequestHandler
  /** Universal: uids dos administradores da plataforma (env PLATFORM_ADMIN_UIDS). */
  platformAdminUids?: readonly string[]
  /** Privado: empresas fixas (padrão: GL12 Studios, GL12 Consulting, SurgiLar). Ignorado na universal. */
  fixedCompanies?: Readonly<Record<string, FixedCompany>>
  /**
   * Aceitar convite SEMPRE exige e-mail verificado no Firebase Auth, exceto para estes uids (decisão do dono em
   * 17/12/2026: só ele fica isento). Env: EMAIL_VERIFICATION_EXEMPT_UIDS. Padrão: nenhum.
   */
  emailVerificationExemptUids?: readonly string[]
  /** Limites por usuário (em memória). `false` desliga (só testes). */
  rateLimit?: false | { writesPerMinute?: number; invitesAcceptPer15Min?: number; sensitivePer15Min?: number }
  now?: () => Date
  /**
   * Ações sensíveis (apagar contato, exportar dados, mudar papel, remover membro, alterar marca, criar empresa)
   * exigem login com senha há no máximo este tempo (claim auth_time). Padrão: 600 s (10 min).
   */
  recentLoginMaxAgeSec?: number
  /** Relógio real para a checagem do auth_time (testes). Padrão: Date.now. */
  wallClockMs?: () => number
  /** "Sair de todos os dispositivos": revoga os refresh tokens do usuário (Admin Auth `revokeRefreshTokens`). */
  revokeSessions?: (uid: string) => Promise<void>
  /** v1.5 — grava o nome informado ao aceitar convite também no Firebase Auth (Admin Auth `updateUser`). */
  updateDisplayName?: (uid: string, displayName: string) => Promise<void>
}

/** Rotas sensíveis com limite próprio de tentativas. */
const SENSITIVE: Array<[string, RegExp]> = [
  ['DELETE', /^\/contacts\/[^/]+\/?$/],
  ['GET', /^\/contacts\/[^/]+\/export\/?$/],
  ['PATCH', /^\/members\/[^/]+\/?$/],
  ['DELETE', /^\/members\/[^/]+\/?$/],
  ['POST', /^\/members\/invite\/?$/],
  ['PATCH', /^\/settings\/?$/],
  ['POST', /^\/platform\/companies\/?$/],
  ['POST', /^\/session\/revoke\/?$/],
]
const isSensitive = (req: Request) => SENSITIVE.some(([m, re]) => req.method === m && re.test(req.path))

/**
 * Rotas /api/crm (contrato em @gl12/crm-contract). Monta: autenticação → limites → JSON → rotas → erros.
 * A empresa vem do usuário autenticado; o cabeçalho `X-Company-Id` só vale se for uma das empresas dele
 * (e, na edição privada, uma das empresas fixas).
 */
export function createCrmRouter(opts: CrmRouterOptions) {
  if (opts.edition !== 'privado' && opts.edition !== 'universal') throw new Error('edition deve ser "privado" ou "universal".')
  const deps: CrmDeps = {
    db: opts.db,
    edition: opts.edition,
    now: opts.now ?? (() => new Date()),
    fixedCompanies: opts.edition === 'privado' ? opts.fixedCompanies ?? PRIVATE_COMPANIES : null,
    platformAdminUids: new Set(opts.edition === 'universal' ? opts.platformAdminUids ?? [] : []),
    emailVerificationExemptUids: new Set(opts.emailVerificationExemptUids ?? []),
  }
  const authenticate = opts.authenticate ?? (opts.auth ? createRequireAuth({ db: opts.db, verifyIdToken: (t) => opts.auth!.verifyIdToken(t, true), emailVerificationExemptUids: opts.emailVerificationExemptUids }) : undefined)
  if (!authenticate) throw new Error('createCrmRouter: informe `auth` (Firebase Admin Auth) ou `authenticate`.')

  const r = Router()
  r.use(authenticate)

  // Limites simples em memória: escritas por usuário e aceite de convite (por usuário e por IP).
  if (opts.rateLimit !== false) {
    const writes = opts.rateLimit?.writesPerMinute ?? 120
    const accepts = opts.rateLimit?.invitesAcceptPer15Min ?? 10
    const isAccept = (req: Request) => req.method === 'POST' && /^\/invites\/[^/]+\/accept\/?$/.test(req.path)
    // Prévia do convite (GET /invites/:code): busca por código, então também tem limite próprio (6x o do aceite).
    const isPreview = (req: Request) => req.method === 'GET' && /^\/invites\/[^/]+\/?$/.test(req.path)
    r.use(rateLimiter({ windowMs: 15 * 60_000, max: accepts * 6, key: (req) => (isPreview(req) ? `p:${req.user?.uid}` : undefined) }))
    r.use(rateLimiter({ windowMs: 15 * 60_000, max: accepts, key: (req) => (isAccept(req) ? `u:${req.user?.uid}` : undefined) }))
    r.use(rateLimiter({ windowMs: 15 * 60_000, max: accepts * 3, key: (req) => (isAccept(req) ? `ip:${req.ip}` : undefined) }))
    // Rotas sensíveis (exportar, apagar, equipe, marca, criar empresa, sair de todos os dispositivos): limite próprio.
    const sensitive = opts.rateLimit?.sensitivePer15Min ?? 30
    r.use(rateLimiter({ windowMs: 15 * 60_000, max: sensitive, key: (req) => (isSensitive(req) ? `s:${req.user?.uid}` : undefined) }))
    r.use(rateLimiter({ windowMs: 60_000, max: writes, key: (req) => (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS' ? `w:${req.user?.uid}` : undefined) }))
  }

  // Corpo JSON: 3 MB só na importação de CSV (arquivo de até 2 MB + escapes); 100 KB no resto.
  r.use('/contacts/import', express.json({ limit: '3mb' }))
  r.use(express.json({ limit: '100kb' }))

  const maxAge = opts.recentLoginMaxAgeSec ?? RECENT_LOGIN_MAX_AGE_SEC
  const wallClock = opts.wallClockMs ?? Date.now
  /** Login recente obrigatório (checado aqui no servidor, pelo auth_time do token). */
  const recent = (req: Request) => assertRecentLogin(req.user!, maxAge, wallClock())

  const allowed = companyAllowed(deps)
  const ctxOf = (req: Request): Ctx => {
    if (!req.user) throw new CrmError(401, 'Não autenticado.')
    const header = req.headers['x-company-id']
    const requested = typeof header === 'string' && header ? header : undefined
    const actor = resolveActor(req.user, requested, allowed)
    return { ...deps, user: req.user, actor, repo: crmRepo(deps.db, actor, deps.now) }
  }
  const h = (fn: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next) }
  const qs = (v: unknown) => (typeof v === 'string' ? v : undefined)
  const num = (v: unknown) => (typeof v === 'string' && /^\d{1,4}$/.test(v) ? Number(v) : undefined)
  const id = (req: Request, name = 'id') => String(req.params[name])

  /* ---------- sem empresa ---------- */
  r.get('/session', h(async (req, res) => { res.json(await buildSession(deps, req.user!)) }))
  // Sair de todos os dispositivos: revoga os refresh tokens; como o token é verificado com checagem de revogação,
  // as sessões abertas em outros aparelhos deixam de funcionar na próxima requisição.
  // Exige login recente (quem pegou um aparelho destravado não consegue derrubar as sessões do dono) e fica na
  // auditoria de cada empresa da pessoa.
  r.post('/session/revoke', h(async (req, res) => {
    if (!opts.revokeSessions) throw new CrmError(501, 'Indisponível neste servidor.')
    recent(req)
    const user = req.user!
    // Auditoria ANTES de revogar: se a gravação falhar, nada é revogado e a pessoa vê o erro (não fica ação sem registro).
    const companies = Object.keys(user.companyRoles).filter(allowed)
    if (companies.length) {
      const at = deps.now()
      const batch = deps.db.batch()
      for (const companyId of companies)
        batch.create(deps.db.collection(AUDIT_COLLECTION).doc(), auditEntry({ uid: user.uid, companyId }, at, { action: 'update', collection: 'crm_sessions', docId: user.uid, before: null, after: { revokedAllDevices: true } }))
      await batch.commit()
    }
    await opts.revokeSessions(user.uid)
    res.status(204).end()
  }))
  r.get('/invites/:code', h(async (req, res) => { res.json(await previewInvite(deps, req.user!, id(req, 'code'))) }))
  r.post('/invites/:code/accept', h(async (req, res) => {
    const input = parseInviteAccept(req.body)
    const out = await acceptInvite(deps, req.user!, id(req, 'code'), input)
    // O nome já ficou na equipe (users/{uid}); no Auth é complemento: se falhar, registra e segue.
    if (input.displayName && opts.updateDisplayName)
      await opts.updateDisplayName(req.user!.uid, input.displayName).catch((e: unknown) => logError('updateDisplayName', e))
    res.json(out)
  }))
  r.get('/platform/companies', h(async (req, res) => { res.json({ items: await listCompanies(deps, req.user!) }) }))
  r.post('/platform/companies', h(async (req, res) => {
    if (deps.edition === 'universal' && deps.platformAdminUids.has(req.user!.uid)) recent(req)
    res.status(201).json(await createCompany(deps, req.user!, req.body))
  }))

  /* ---------- contatos ---------- */
  r.get('/contacts', h(async (req, res) => {
    const q = req.query
    res.json(await contactsService(ctxOf(req)).list({ q: qs(q.q), tag: qs(q.tag), ownerId: qs(q.ownerId), channel: qs(q.channel) as Channel | undefined, contentSourceId: qs(q.contentSourceId), limit: num(q.limit), after: qs(q.after) }))
  }))
  r.post('/contacts/import/preview', h(async (req, res) => { res.json(await importService(ctxOf(req)).preview(req.body)) }))
  r.post('/contacts/import/commit', h(async (req, res) => { res.json(await importService(ctxOf(req)).commit(req.body)) }))
  r.post('/contacts', h(async (req, res) => { res.status(201).json(await contactsService(ctxOf(req)).create(req.body)) }))
  r.get('/contacts/:id', h(async (req, res) => { res.json(await contactsService(ctxOf(req)).get(id(req))) }))
  r.patch('/contacts/:id', h(async (req, res) => { res.json(await contactsService(ctxOf(req)).update(id(req), req.body)) }))
  r.delete('/contacts/:id', h(async (req, res) => {
    const ctx = ctxOf(req)
    assertRole(ctx.actor, 'admin')
    recent(req)
    await contactsService(ctx).erase(id(req))
    res.status(204).end()
  }))
  r.get('/contacts/:id/export', h(async (req, res) => {
    const ctx = ctxOf(req)
    assertRole(ctx.actor, 'admin', 'gestor')
    recent(req)
    res.json(await contactsService(ctx).exportData(id(req)))
  }))
  r.get('/contacts/:id/activities', h(async (req, res) => { res.json({ items: await contactsService(ctxOf(req)).listActivities(id(req)) }) }))
  r.post('/contacts/:id/activities', h(async (req, res) => { res.status(201).json(await contactsService(ctxOf(req)).addActivity(id(req), req.body)) }))

  /* ---------- origem por vídeo/post ---------- */
  r.get('/content-sources', h(async (req, res) => {
    const rows = await ctxOf(req).repo.list('crm_content_sources', 200)
    res.json({ items: rows.sort((a, b) => String(a.name).localeCompare(String(b.name), 'pt-BR')) })
  }))
  r.post('/content-sources', h(async (req, res) => {
    const ctx = ctxOf(req)
    assertCan(ctx.actor, 'crm_content_sources', 'write')
    res.status(201).json(await ctx.repo.create('crm_content_sources', parseContentSource(req.body)))
  }))
  r.patch('/content-sources/:id', h(async (req, res) => {
    const ctx = ctxOf(req)
    assertCan(ctx.actor, 'crm_content_sources', 'write')
    const current = await ctx.repo.get('crm_content_sources', id(req))
    const body = typeof req.body === 'object' && req.body !== null ? req.body : {}
    const next = parseContentSource({ ...current, ...body })
    res.json(await ctx.repo.update('crm_content_sources', id(req), next, { unset: ['url', 'publishedAt'].filter((k) => !(k in next)) }))
  }))

  /* ---------- funil ---------- */
  r.get('/pipelines', h(async (req, res) => { res.json({ items: await pipelinesService(ctxOf(req)).list() }) }))
  r.post('/pipelines', h(async (req, res) => { res.status(201).json(await pipelinesService(ctxOf(req)).create(req.body)) }))
  r.put('/pipelines/:id', h(async (req, res) => { res.json(await pipelinesService(ctxOf(req)).replace(id(req), req.body)) }))

  r.get('/deals', h(async (req, res) => {
    const q = req.query
    res.json(await dealsService(ctxOf(req)).list({ pipelineId: qs(q.pipelineId), stageId: qs(q.stageId), status: qs(q.status) as DealStatus | undefined, ownerId: qs(q.ownerId), contactId: qs(q.contactId), limit: num(q.limit), after: qs(q.after) }))
  }))
  r.post('/deals', h(async (req, res) => { res.status(201).json(await dealsService(ctxOf(req)).create(req.body)) }))
  r.get('/deals/:id', h(async (req, res) => { res.json(await dealsService(ctxOf(req)).get(id(req))) }))
  r.patch('/deals/:id/stage', h(async (req, res) => { res.json(await dealsService(ctxOf(req)).changeStage(id(req), req.body)) }))
  r.patch('/deals/:id', h(async (req, res) => { res.json(await dealsService(ctxOf(req)).update(id(req), req.body)) }))
  r.delete('/deals/:id', h(async (req, res) => { await dealsService(ctxOf(req)).remove(id(req)); res.status(204).end() }))

  /* ---------- tarefas e próxima melhor ação ---------- */
  r.get('/tasks', h(async (req, res) => {
    const q = req.query
    res.json({ items: await tasksService(ctxOf(req)).list({ scope: qs(q.scope), ownerId: qs(q.ownerId), contactId: qs(q.contactId), dealId: qs(q.dealId) }) })
  }))
  r.post('/tasks', h(async (req, res) => { res.status(201).json(await tasksService(ctxOf(req)).create(req.body)) }))
  r.patch('/tasks/:id', h(async (req, res) => { res.json(await tasksService(ctxOf(req)).update(id(req), req.body)) }))
  r.delete('/tasks/:id', h(async (req, res) => { await tasksService(ctxOf(req)).remove(id(req)); res.status(204).end() }))

  r.get('/suggestions', h(async (req, res) => { res.json({ items: await suggestionsService(ctxOf(req)).list() }) }))
  r.patch('/suggestions/:key', h(async (req, res) => { res.json(await suggestionsService(ctxOf(req)).decide(id(req, 'key'), req.body)) }))

  /* ---------- painel, configurações, equipe, auditoria ---------- */
  r.get('/dashboard', h(async (req, res) => { res.json(await buildDashboard(ctxOf(req))) }))
  r.get('/settings', h(async (req, res) => { res.json(await getSettings(ctxOf(req))) }))
  r.patch('/settings', h(async (req, res) => {
    const ctx = ctxOf(req)
    assertCan(ctx.actor, 'crm_settings', 'write')
    if (typeof req.body === 'object' && req.body !== null && 'branding' in req.body && ctx.edition === 'universal') recent(req) // alterar a marca
    res.json(await patchSettings(ctx, req.body))
  }))

  r.get('/members', h(async (req, res) => { res.json({ items: await teamService(ctxOf(req)).listMembers() }) }))
  r.post('/members/invite', h(async (req, res) => {
    const ctx = ctxOf(req)
    assertRole(ctx.actor, 'admin')
    recent(req) // um convite dá acesso a dados da empresa: só com login recente
    res.status(201).json(await teamService(ctx).createInvite(req.body))
  }))
  r.patch('/members/:uid', h(async (req, res) => {
    const ctx = ctxOf(req)
    assertRole(ctx.actor, 'admin')
    recent(req)
    res.json(await teamService(ctx).changeRole(id(req, 'uid'), req.body))
  }))
  r.delete('/members/:uid', h(async (req, res) => {
    const ctx = ctxOf(req)
    assertRole(ctx.actor, 'admin')
    recent(req)
    await teamService(ctx).removeMember(id(req, 'uid'))
    res.status(204).end()
  }))
  r.get('/invites', h(async (req, res) => { res.json({ items: await teamService(ctxOf(req)).listInvites() }) }))
  r.delete('/invites/:id', h(async (req, res) => { await teamService(ctxOf(req)).revokeInvite(id(req)); res.status(204).end() }))

  r.get('/audit', h(async (req, res) => {
    const ctx = ctxOf(req)
    assertRole(ctx.actor, 'admin')
    res.json(await ctx.repo.listAudit({ after: qs(req.query.after), limit: num(req.query.limit) }))
  }))

  r.use((_req: Request, res: Response) => { res.status(404).json({ error: 'Rota não encontrada.' }) })
  r.use(crmErrorHandler)
  return r
}
