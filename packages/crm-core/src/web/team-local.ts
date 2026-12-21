// Equipe, convites e plataforma na edição SEM SERVIDOR. Mesmo comportamento da versão com servidor (team.ts,
// platform.ts), mas com a equipe em `crm_members/{empresa}_{uid}` (nome + papel) e o e-mail em
// `crm_member_emails` (só o admin lê). Tudo o que é gravado passa pela regra do Firestore, que confere de novo.
import type { Firestore } from 'firebase-admin/firestore'
import type { CompanyCreateResponse, Invite, InviteAcceptInput, InviteAcceptResponse, InviteBlocker, InvitePreview, InviteStatus, Member, MemberListItem, PlatformCompany, Role } from '@gl12/crm-contract'
import { companyAllowed, readCompany, type Ctx, type CrmDeps, type PeopleDirectory } from '../context.js'
import { NEUTRAL_COLOR, PIPELINE_TEMPLATES, defaultSettings } from '../editions.js'
import { randomId } from '../ids.js'
import { assertRole } from '../permissions.js'
import { newStageId } from '../pipelines.js'
import { crmRepo, mapFirestoreError } from '../repo.js'
import { INVITE_TTL_MS, maskEmail, newInviteCode, teamService } from '../team.js'
import { CrmError, notFound, type AuthenticatedUser, type Doc } from '../types.js'
import { normalizeText, obj, parseCompanyCreate, parseInvite, parseRole } from '../validate.js'
import type { WebSdk } from './adapter.js'

export const MEMBERS = 'crm_members'
export const MEMBER_EMAILS = 'crm_member_emails'
export const memberDocId = (companyId: string, uid: string) => `${companyId}_${uid}`
const MAX_MEMBERS = 500

/** Quem é da empresa e o nome de cada um, lidos de `crm_members`. */
export function membersDirectory(db: Firestore): PeopleDirectory {
  return {
    async isMember(companyId, uid) {
      if (!uid || uid.includes('/')) return false
      const s = await db.collection(MEMBERS).doc(memberDocId(companyId, uid)).get()
      return s.exists && s.data()?.companyId === companyId
    },
    async displayNames(companyId, uids) {
      const out = new Map<string, string>()
      const valid = uids.filter((u) => u && !u.includes('/'))
      if (!valid.length) return out
      for (const s of await db.getAll(...valid.map((u) => db.collection(MEMBERS).doc(memberDocId(companyId, u))))) {
        const d = s.data()
        out.set(s.id.slice(companyId.length + 1), s.exists && typeof d?.displayName === 'string' ? d.displayName : '')
      }
      return out
    },
  }
}

const rethrow = (e: unknown): never => {
  if (e instanceof CrmError) throw e
  return mapFirestoreError(e)
}
const isInviteCode = (code: unknown): code is string => typeof code === 'string' && /^[A-Za-z0-9_-]{20,64}$/.test(code)

/** Convite como a interface espera: o código é o próprio id do documento. */
function presentInvite(id: string, d: Doc): Invite {
  const { expiresAtTs: _t, companyName: _n, branding: _b, rev: _r, ...rest } = d
  void _t; void _n; void _b; void _r
  return { id, ...(rest as Omit<Invite, 'id' | 'code'>), code: id }
}

type Ext = { sdk: WebSdk; maxItemsPerBatch: number }

export function localTeamService(ctx: Ctx, ext: Ext) {
  const { db, actor } = ctx
  const companyRef = () => db.collection('crm_companies').doc(actor.companyId)
  const trustedRepo = () => crmRepo(db, actor, ctx.now, { maxItemsPerBatch: ext.maxItemsPerBatch })

  async function loadMember(uid: string) {
    if (typeof uid !== 'string' || !uid || uid.includes('/')) throw notFound()
    const ref = db.collection(MEMBERS).doc(memberDocId(actor.companyId, uid))
    const snap = await ref.get()
    if (!snap.exists || snap.data()?.companyId !== actor.companyId) throw notFound()
    return { ref, data: snap.data() as Doc }
  }
  async function adminCount() {
    const s = await companyRef().get()
    return typeof s.data()?.adminCount === 'number' ? (s.data()!.adminCount as number) : 0
  }
  const toMember = (d: Doc, email: string | null): Member => ({
    uid: String(d.uid),
    email,
    displayName: typeof d.displayName === 'string' && d.displayName ? d.displayName : null,
    role: d.role as Role,
    ...(typeof d.joinedAt === 'string' ? { joinedAt: d.joinedAt } : {}),
  })

  return {
    /** Admin: com e-mail. Gestor: sem e-mail (o e-mail da equipe só o admin lê nesta edição). Atendente: uid, nome e papel. */
    async listMembers(): Promise<MemberListItem[]> {
      const snap = await db.collection(MEMBERS).where('companyId', '==', actor.companyId).limit(MAX_MEMBERS).get()
      const emails = new Map<string, string>()
      if (actor.role === 'admin') {
        const es = await db.collection(MEMBER_EMAILS).where('companyId', '==', actor.companyId).limit(MAX_MEMBERS).get()
        for (const e of es.docs) emails.set(String(e.get('uid')), String(e.get('email')))
      }
      const all = snap.docs
        .map((d) => toMember(d.data() as Doc, emails.get(String(d.get('uid'))) ?? null))
        .sort((a, b) => (a.displayName ?? a.email ?? a.uid).localeCompare(b.displayName ?? b.email ?? b.uid, 'pt-BR'))
      if (actor.role === 'atendente') return all.map((m) => ({ uid: m.uid, displayName: m.displayName, role: m.role }))
      return all
    },

    /** Muda o papel (admin, login recente). Nunca deixa a empresa sem administrador. */
    async changeRole(uid: string, body: unknown): Promise<Member> {
      assertRole(actor, 'admin')
      const role = parseRole(obj(body).role)
      const loaded = await loadMember(uid)
      const before = loaded.data.role as Role
      if (before === role) return toMember(loaded.data, null)
      if (before === 'admin' && (await adminCount()) <= 1) throw new CrmError(409, 'A empresa precisa de ao menos um administrador. Promova outra pessoa antes.')
      const b = db.batch()
      const w = trustedRepo().writer({ trusted: true })
      const after = w.update(MEMBERS, loaded, { role })
      w.applyTo(b as never)
      if (before === 'admin' || role === 'admin')
        b.update(companyRef(), { adminCount: ext.sdk.increment(role === 'admin' ? 1 : -1), adminChange: loaded.ref.id } as never)
      await b.commit().catch(rethrow)
      return toMember(after, null)
    },

    /** Remove da empresa (admin, login recente). Nunca remove o último administrador. */
    async removeMember(uid: string): Promise<void> {
      assertRole(actor, 'admin')
      const loaded = await loadMember(uid)
      if (loaded.data.role === 'admin' && (await adminCount()) <= 1) throw new CrmError(409, 'Não é possível remover o último administrador da empresa.')
      const b = db.batch()
      const w = trustedRepo().writer({ trusted: true })
      w.remove(MEMBERS, loaded)
      w.applyTo(b as never)
      b.delete(db.collection(MEMBER_EMAILS).doc(loaded.ref.id))
      if (loaded.data.role === 'admin') b.update(companyRef(), { adminCount: ext.sdk.increment(-1), adminChange: loaded.ref.id } as never)
      await b.commit().catch(rethrow)
    },

    async listInvites(): Promise<Invite[]> {
      assertRole(actor, 'admin')
      const rows = await ctx.repo.query('crm_invites', (q) => q.limit(200))
      return rows.map(({ id, ...d }) => presentInvite(id, d)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },

    /** Gera convite para COPIAR (nada é enviado). Válido por 7 dias. O código é o id do documento. */
    async createInvite(body: unknown): Promise<Invite> {
      assertRole(actor, 'admin')
      const { email, role } = parseInvite(body)
      const nowIso = ctx.now().toISOString()
      const already = await db.collection(MEMBER_EMAILS).where('companyId', '==', actor.companyId).where('email', '==', email).limit(1).get()
      if (!already.empty) throw new CrmError(409, 'Esta pessoa já é membro da empresa.')
      const pending = (await ctx.repo.query('crm_invites', (q) => q.where('email', '==', email).limit(50)))
        .find((i) => !i.revoked && !i.acceptedAt && String(i.expiresAt) > nowIso)
      if (pending) throw new CrmError(409, 'Já existe um convite pendente para este e-mail. Revogue-o para gerar outro.', { duplicateOf: pending.id })
      const company = await readCompany(ctx, actor.companyId)
      const expires = new Date(ctx.now().getTime() + INVITE_TTL_MS)
      const doc = await ctx.repo.create('crm_invites', {
        email,
        role,
        expiresAt: expires.toISOString(),
        expiresAtTs: ext.sdk.Timestamp.fromDate(expires),
        revoked: false,
        companyName: company.name,
        branding: company.settings.branding,
      }, { id: newInviteCode() })
      const { id, ...rest } = doc
      return presentInvite(id, rest)
    },

    revokeInvite: (id: string) => teamService(ctx).revokeInvite(id),
  }
}

/** Prévia do convite para a tela de aceitar (qualquer pessoa logada que tenha o código). */
export async function localPreviewInvite(deps: CrmDeps, user: AuthenticatedUser, code: string): Promise<InvitePreview> {
  if (!isInviteCode(code)) throw new CrmError(404, 'Convite não encontrado.')
  const snap = await deps.db.collection('crm_invites').doc(code).get()
  const inv = snap.data()
  if (!snap.exists || !inv) throw new CrmError(404, 'Convite não encontrado.')
  const companyId = String(inv.companyId)
  if (!companyAllowed(deps)(companyId)) throw new CrmError(404, 'Convite não encontrado.')
  const fixed = deps.fixedCompanies?.[companyId]
  const companyName = fixed?.name ?? (typeof inv.companyName === 'string' ? inv.companyName : companyId)
  const stored = (inv.branding ?? {}) as Partial<InvitePreview['branding']>
  const branding = fixed ? { ...fixed.branding } : { displayName: stored.displayName || companyName, primaryColor: stored.primaryColor || NEUTRAL_COLOR, ...(stored.logoUrl ? { logoUrl: stored.logoUrl } : {}) }
  const status: InviteStatus = inv.revoked === true ? 'revoked' : inv.acceptedAt ? 'accepted' : String(inv.expiresAt) <= deps.now().toISOString() ? 'expired' : 'pending'
  let blocker: InviteBlocker | undefined
  if (status === 'pending') {
    if (!user.email || user.email.toLowerCase() !== String(inv.email).toLowerCase()) blocker = 'other_email'
    else if (user.companyRoles[companyId]) blocker = 'already_member'
  }
  return { companyId, companyName, branding, role: inv.role as Role, expiresAt: String(inv.expiresAt), emailHint: maskEmail(String(inv.email)), status, ...(blocker ? { blocker } : {}) }
}

/**
 * Aceitar convite: entra na equipe (crm_members + e-mail), marca o convite como usado e, se for admin, soma 1 no
 * contador — tudo num lote só. A regra do Firestore confere e-mail, validade, papel e uso único.
 */
export async function localAcceptInvite(deps: CrmDeps, user: AuthenticatedUser, code: string, input: InviteAcceptInput, ext: Ext): Promise<InviteAcceptResponse> {
  if (!isInviteCode(code)) throw new CrmError(404, 'Convite não encontrado.')
  const { db } = deps
  const ref = db.collection('crm_invites').doc(code)
  const snap = await ref.get()
  const inv = snap.data()
  if (!snap.exists || !inv) throw new CrmError(404, 'Convite não encontrado.')
  const companyId = String(inv.companyId)
  if (!companyAllowed(deps)(companyId)) throw new CrmError(404, 'Convite não encontrado.')
  if (inv.revoked === true) throw new CrmError(410, 'Este convite foi revogado.')
  if (inv.acceptedAt) throw new CrmError(410, 'Este convite já foi usado.')
  if (String(inv.expiresAt) <= deps.now().toISOString()) throw new CrmError(410, 'Este convite expirou. Peça um novo ao administrador.')
  if (!user.email || user.email.toLowerCase() !== String(inv.email).toLowerCase())
    throw new CrmError(403, 'Este convite é para outro e-mail. Entre com a conta do e-mail convidado.')
  if (user.companyRoles[companyId]) throw new CrmError(409, 'Você já é membro desta empresa.')
  const role = inv.role as Role
  const mid = memberDocId(companyId, user.uid)
  const at = deps.now().toISOString()
  const displayName = input.displayName ?? user.displayName ?? ''
  const repo = crmRepo(db, { uid: user.uid, companyId, role }, deps.now, { maxItemsPerBatch: ext.maxItemsPerBatch })
  const w = repo.writer({ trusted: true })
  w.create(MEMBERS, { uid: user.uid, role, ...(displayName ? { displayName } : {}), joinedAt: at, inviteCode: code }, { id: mid })
  w.update('crm_invites', { ref: ref as never, data: inv as Doc }, { acceptedBy: user.uid, acceptedAt: at })
  const b = db.batch()
  w.applyTo(b as never)
  b.create(db.collection(MEMBER_EMAILS).doc(mid), { companyId, uid: user.uid, email: user.email.toLowerCase() })
  if (role === 'admin') b.update(db.collection('crm_companies').doc(companyId), { adminCount: ext.sdk.increment(1), adminChange: mid } as never)
  await b.commit().catch(rethrow)
  return { companyId, role }
}

const slug = (name: string) => normalizeText(name).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'empresa'

/** Universal — lista de empresas (só admin da plataforma). Sem contatos, negócios ou qualquer dado comercial. */
export async function localListCompanies(deps: CrmDeps, user: AuthenticatedUser): Promise<PlatformCompany[]> {
  if (deps.edition !== 'universal') throw new CrmError(404, 'Não encontrado.')
  if (!deps.platformAdminUids.has(user.uid)) throw new CrmError(403, 'Só o administrador da plataforma vê a lista de empresas.')
  const snap = await deps.db.collection('crm_companies').orderBy('createdAt', 'desc').limit(500).get()
  const nowIso = deps.now().toISOString()
  return Promise.all(snap.docs.filter((d) => d.get('companyId') === d.id).map(async (d) => {
    const [company, members, invites] = await Promise.all([
      readCompany(deps, d.id),
      deps.db.collection(MEMBERS).where('companyId', '==', d.id).count().get(),
      deps.db.collection('crm_invites').where('companyId', '==', d.id).limit(200).get(),
    ])
    const pendingInvites = invites.docs.filter((i) => i.get('revoked') !== true && !i.get('acceptedAt') && String(i.get('expiresAt')) > nowIso).length
    return { id: d.id, name: company.name, branding: company.settings.branding, createdAt: String(d.get('createdAt')), memberCount: members.data().count, pendingInvites }
  }))
}

/**
 * Universal — cria empresa + configurações + funil do modelo + convite do primeiro admin (admin da plataforma,
 * login recente). Em lotes separados, nessa ordem (a regra de cada item confere que a empresa já existe).
 */
export async function localCreateCompany(deps: CrmDeps, user: AuthenticatedUser, body: unknown, ext: Ext): Promise<CompanyCreateResponse> {
  if (deps.edition !== 'universal') throw new CrmError(404, 'Não encontrado.')
  if (!deps.platformAdminUids.has(user.uid)) throw new CrmError(403, 'Só o administrador da plataforma cria empresas.')
  const input = parseCompanyCreate(body)
  const now = deps.now()
  const companyId = `${slug(input.name)}-${randomId(4).replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 6) || 'x'}`
  const repo = crmRepo(deps.db, { uid: user.uid, companyId, role: 'admin' }, deps.now, { maxItemsPerBatch: ext.maxItemsPerBatch })
  const branding = {
    displayName: input.branding?.displayName || input.name,
    primaryColor: input.branding?.primaryColor || NEUTRAL_COLOR,
    ...(input.branding?.logoUrl ? { logoUrl: input.branding.logoUrl } : {}),
  }
  const tpl = PIPELINE_TEMPLATES[input.pipelineTemplate]
  const step = async (fn: (w: ReturnType<typeof repo.writer>) => void) => {
    const w = repo.writer({ trusted: true })
    fn(w)
    await w.commit()
  }
  try {
    await step((w) => w.create('crm_companies', { name: input.name, adminCount: 0 }, { id: companyId }))
    await step((w) => w.create('crm_settings', { ...defaultSettings(branding), lostReasons: [...tpl.lostReasons] }, { id: companyId }))
    await step((w) => w.create('crm_pipelines', { name: tpl.name, stages: tpl.stages.map((s) => ({ id: newStageId(), ...s })), isDefault: true, suggested: true }))
  } catch (e) {
    rethrow(e)
  }
  const expires = new Date(now.getTime() + INVITE_TTL_MS)
  let invite: Doc & { id: string } = { id: '' }
  await step((w) => {
    invite = w.create('crm_invites', {
      email: input.firstAdminEmail,
      role: 'admin',
      expiresAt: expires.toISOString(),
      expiresAtTs: ext.sdk.Timestamp.fromDate(expires),
      revoked: false,
      companyName: input.name,
      branding,
    }, { id: newInviteCode() })
  }).catch(rethrow)
  const { id, ...rest } = invite
  return { companyId, invite: presentInvite(id, rest) }
}
