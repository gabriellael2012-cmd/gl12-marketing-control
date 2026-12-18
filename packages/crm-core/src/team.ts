import { randomBytes } from 'node:crypto'
import { FieldValue, type DocumentSnapshot, type Firestore, type Transaction } from 'firebase-admin/firestore'
import type { Invite, InviteAcceptInput, InviteAcceptResponse, InviteBlocker, InvitePreview, InviteStatus, Member, MemberListItem, Role } from '@gl12/crm-contract'
import type { Ctx, CrmDeps } from './context.js'
import { companyAllowed, readCompany } from './context.js'
import { assertRole, rolesFromUserDoc } from './permissions.js'
import { auditEntry, mapFirestoreError } from './repo.js'
import { AUDIT_COLLECTION, CrmError, USERS_COLLECTION, notFound, type AuthenticatedUser, type Doc } from './types.js'
import { obj, parseInvite, parseRole } from './validate.js'

export const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000
const MAX_MEMBERS_LISTED = 500

/** Código de convite: 24 bytes aleatórios do gerador criptográfico (192 bits), em base64url. */
export const newInviteCode = () => randomBytes(24).toString('base64url')

/**
 * Grava papéis por empresa no formato novo (`companyRoles` + `companyIds` em sincronia, sem `role` único).
 * Documentos no formato antigo são migrados na primeira escrita.
 */
export function rolesWrite(roles: Record<string, Role>) {
  return { companyRoles: roles, companyIds: Object.keys(roles).sort(), role: FieldValue.delete() }
}

function toMember(uid: string, data: Doc, companyId: string): Member | null {
  const role = rolesFromUserDoc(data)[companyId]
  if (!role) return null
  const joined = (data.companyJoinedAt as Record<string, string> | undefined)?.[companyId]
  return {
    uid,
    email: typeof data.email === 'string' ? data.email : null,
    displayName: typeof data.displayName === 'string' ? data.displayName : null,
    role,
    ...(joined ? { joinedAt: joined } : {}),
  }
}

async function companyMembersTx(db: Firestore, tx: Transaction, companyId: string) {
  const snap = await tx.get(db.collection(USERS_COLLECTION).where('companyIds', 'array-contains', companyId).limit(MAX_MEMBERS_LISTED))
  return snap.docs
}
const adminsAmong = (docs: DocumentSnapshot[], companyId: string) => docs.filter((d) => rolesFromUserDoc(d.data())[companyId] === 'admin').map((d) => d.id)

const presentInvite = (id: string, d: Doc): Invite => ({ id, ...(d as Omit<Invite, 'id'>) })

export function teamService(ctx: Ctx) {
  const { db, actor } = ctx
  const audit = (a: Parameters<typeof auditEntry>[2]) => auditEntry(actor, ctx.now(), a)

  return {
    /**
     * Admin/gestor: dados completos. Atendente: uid + nome + papel (contrato v1.6), sem e-mail nem data de entrada.
     * Basta para mostrar responsáveis e a aba Equipe em modo leitura.
     */
    async listMembers(): Promise<MemberListItem[]> {
      const snap = await db.collection(USERS_COLLECTION).where('companyIds', 'array-contains', actor.companyId).limit(MAX_MEMBERS_LISTED).get()
      const all = snap.docs
        .map((d) => toMember(d.id, d.data(), actor.companyId))
        .filter((m): m is Member => !!m)
        .sort((a, b) => (a.displayName ?? a.email ?? a.uid).localeCompare(b.displayName ?? b.email ?? b.uid, 'pt-BR'))
      // sem nome cadastrado (conta antiga): o atendente vê o e-mail MASCARADO ("m•••@dominio.com"), nunca o inteiro
      return actor.role === 'atendente'
        ? all.map((m) => ({ uid: m.uid, displayName: m.displayName, role: m.role, ...(!m.displayName && m.email ? { emailHint: maskEmail(m.email) } : {}) }))
        : all
    },

    /** Muda o papel (admin). Nunca deixa a empresa sem administrador. */
    async changeRole(uid: string, body: unknown): Promise<Member> {
      assertRole(actor, 'admin')
      const role = parseRole(obj(body).role)
      return db.runTransaction(async (tx) => {
        const docs = await companyMembersTx(db, tx, actor.companyId)
        const target = docs.find((d) => d.id === uid)
        const roles = rolesFromUserDoc(target?.data())
        if (!target || !roles[actor.companyId]) throw notFound()
        const before = roles[actor.companyId]
        if (before === 'admin' && role !== 'admin' && adminsAmong(docs, actor.companyId).length <= 1)
          throw new CrmError(409, 'A empresa precisa de ao menos um administrador. Promova outra pessoa antes.')
        if (before !== role) {
          tx.update(target.ref, rolesWrite({ ...roles, [actor.companyId]: role }))
          tx.create(db.collection(AUDIT_COLLECTION).doc(), audit({ action: 'update', collection: 'users', docId: uid, before: { role: before }, after: { role } }))
        }
        return toMember(uid, { ...target.data(), companyRoles: { ...roles, [actor.companyId]: role } }, actor.companyId)!
      }).catch(rethrow)
    },

    /** Remove da empresa (admin). Nunca remove o último administrador. Os registros dele continuam com o mesmo responsável. */
    async removeMember(uid: string): Promise<void> {
      assertRole(actor, 'admin')
      await db.runTransaction(async (tx) => {
        const docs = await companyMembersTx(db, tx, actor.companyId)
        const target = docs.find((d) => d.id === uid)
        const roles = rolesFromUserDoc(target?.data())
        if (!target || !roles[actor.companyId]) throw notFound()
        if (roles[actor.companyId] === 'admin' && adminsAmong(docs, actor.companyId).length <= 1)
          throw new CrmError(409, 'Não é possível remover o último administrador da empresa.')
        const { [actor.companyId]: removed, ...rest } = roles
        tx.update(target.ref, { ...rolesWrite(rest), [`companyJoinedAt.${actor.companyId}`]: FieldValue.delete() })
        tx.create(db.collection(AUDIT_COLLECTION).doc(), audit({ action: 'delete', collection: 'users', docId: uid, before: { role: removed }, after: null }))
      }).catch(rethrow)
    },

    async listInvites(): Promise<Invite[]> {
      assertRole(actor, 'admin')
      const rows = await ctx.repo.query('crm_invites', (q) => q.limit(200))
      return rows.map(({ id, ...d }) => presentInvite(id, d)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },

    /** Gera convite para COPIAR (nada é enviado). Válido por 7 dias. */
    async createInvite(body: unknown): Promise<Invite> {
      assertRole(actor, 'admin')
      const { email, role } = parseInvite(body)
      const nowIso = ctx.now().toISOString()
      const already = await db.collection(USERS_COLLECTION).where('companyIds', 'array-contains', actor.companyId).where('email', '==', email).limit(1).get()
      if (!already.empty && rolesFromUserDoc(already.docs[0].data())[actor.companyId]) throw new CrmError(409, 'Esta pessoa já é membro da empresa.')
      const pending = (await ctx.repo.query('crm_invites', (q) => q.where('email', '==', email).limit(50)))
        .find((i) => !i.revoked && !i.acceptedAt && String(i.expiresAt) > nowIso)
      if (pending) throw new CrmError(409, 'Já existe um convite pendente para este e-mail. Revogue-o para gerar outro.', { duplicateOf: pending.id })
      const doc = await ctx.repo.create('crm_invites', {
        email,
        role,
        code: newInviteCode(),
        expiresAt: new Date(ctx.now().getTime() + INVITE_TTL_MS).toISOString(),
        revoked: false,
      })
      const { id, ...rest } = doc
      return presentInvite(id, rest)
    },

    async revokeInvite(id: string): Promise<void> {
      assertRole(actor, 'admin')
      const loaded = await ctx.repo.load('crm_invites', id)
      if (loaded.data.acceptedAt) throw new CrmError(409, 'Convite já foi aceito; para tirar o acesso, remova o membro.')
      if (loaded.data.revoked === true) return
      const w = ctx.repo.writer()
      w.update('crm_invites', loaded, { revoked: true, revokedAt: ctx.now().toISOString(), revokedBy: actor.uid })
      await w.commit()
    },
  }
}

const rethrow = (e: unknown): never => {
  if (e instanceof CrmError) throw e
  return mapFirestoreError(e)
}

const isInviteCode = (code: unknown): code is string => typeof code === 'string' && /^[A-Za-z0-9_-]{20,64}$/.test(code)

/** "maria.silva@empresa.com.br" → "m•••@empresa.com.br" (nunca o e-mail completo). */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@')
  if (at <= 0) return '•••'
  return `${email[0]}•••${email.slice(at)}`
}

/**
 * GET /invites/:code — prévia do convite para a tela de aceitar: empresa (nome e marca), papel, validade,
 * e-mail mascarado e situação. Qualquer usuário logado; não exige empresa; não altera nada.
 * Código inexistente (ou de empresa fora da edição) → 404, igual ao aceite.
 */
export async function previewInvite(deps: CrmDeps, user: AuthenticatedUser, code: string): Promise<InvitePreview> {
  if (!isInviteCode(code)) throw new CrmError(404, 'Convite não encontrado.')
  const snap = await deps.db.collection('crm_invites').where('code', '==', code).limit(1).get()
  if (snap.empty) throw new CrmError(404, 'Convite não encontrado.')
  const inv = snap.docs[0].data()
  const companyId = String(inv.companyId)
  if (!companyAllowed(deps)(companyId)) throw new CrmError(404, 'Convite não encontrado.')
  const company = await readCompany(deps, companyId)
  if (!company.exists) throw new CrmError(404, 'Convite não encontrado.')
  const status: InviteStatus = inv.revoked === true ? 'revoked' : inv.acceptedAt ? 'accepted' : String(inv.expiresAt) <= deps.now().toISOString() ? 'expired' : 'pending'
  let blocker: InviteBlocker | undefined
  if (status === 'pending') {
    if (!user.email || user.email.toLowerCase() !== String(inv.email).toLowerCase()) blocker = 'other_email'
    else if (user.companyRoles[companyId]) blocker = 'already_member'
    else if (!user.emailVerified && !deps.emailVerificationExemptUids.has(user.uid)) blocker = 'email_not_verified'
  }
  return {
    companyId,
    companyName: company.name,
    branding: company.settings.branding,
    role: inv.role as Role,
    expiresAt: String(inv.expiresAt),
    emailHint: maskEmail(String(inv.email)),
    status,
    ...(blocker ? { blocker } : {}),
  }
}

/**
 * POST /invites/:code/accept — qualquer usuário logado; não exige empresa. Só aceita se o e-mail do usuário
 * logado for o MESMO do convite e estiver VERIFICADO (exceto uids em EMAIL_VERIFICATION_EXEMPT_UIDS). Convite expirado, revogado ou já usado → 410.
 * Tudo numa transação: o convite só pode ser usado uma vez, mesmo com cliques simultâneos.
 */
export async function acceptInvite(deps: CrmDeps, user: AuthenticatedUser, code: string, input: InviteAcceptInput = {}): Promise<InviteAcceptResponse> {
  if (!isInviteCode(code)) throw new CrmError(404, 'Convite não encontrado.')
  const { db } = deps
  const result = await db.runTransaction(async (tx) => {
    const snap = await tx.get(db.collection('crm_invites').where('code', '==', code).limit(1))
    if (snap.empty) throw new CrmError(404, 'Convite não encontrado.')
    const inviteDoc = snap.docs[0]
    const inv = inviteDoc.data()
    const now = deps.now()
    const companyId = String(inv.companyId)
    if (!companyAllowed(deps)(companyId)) throw new CrmError(404, 'Convite não encontrado.')
    if (inv.revoked === true) throw new CrmError(410, 'Este convite foi revogado.')
    if (inv.acceptedAt) throw new CrmError(410, 'Este convite já foi usado.')
    if (String(inv.expiresAt) <= now.toISOString()) throw new CrmError(410, 'Este convite expirou. Peça um novo ao administrador.')
    if (!user.email || user.email.toLowerCase() !== String(inv.email).toLowerCase())
      throw new CrmError(403, 'Este convite é para outro e-mail. Entre com a conta do e-mail convidado.')
    if (!user.emailVerified && !deps.emailVerificationExemptUids.has(user.uid)) throw new CrmError(403, 'Confirme o seu e-mail antes de aceitar o convite.')
    const userRef = db.collection(USERS_COLLECTION).doc(user.uid)
    const userSnap = await tx.get(userRef)
    const roles = rolesFromUserDoc(userSnap.data())
    if (roles[companyId]) throw new CrmError(409, 'Você já é membro desta empresa.')
    const role = inv.role as Role
    const at = now.toISOString()
    const actor = { uid: user.uid, companyId }
    tx.set(userRef, {
      ...rolesWrite({ ...roles, [companyId]: role }),
      email: user.email.toLowerCase(),
      ...((input.displayName ?? user.displayName) ? { displayName: input.displayName ?? user.displayName } : {}),
      companyJoinedAt: { [companyId]: at },
    }, { merge: true })
    tx.update(inviteDoc.ref, { acceptedBy: user.uid, acceptedAt: at, updatedAt: at }, { lastUpdateTime: inviteDoc.updateTime })
    tx.create(db.collection(AUDIT_COLLECTION).doc(), auditEntry(actor, now, { action: 'update', collection: 'crm_invites', docId: inviteDoc.id, before: { acceptedAt: null }, after: { acceptedBy: user.uid, acceptedAt: at } }))
    tx.create(db.collection(AUDIT_COLLECTION).doc(), auditEntry(actor, now, { action: 'create', collection: 'users', docId: user.uid, before: null, after: { role } }))
    return { companyId, role }
  }).catch(rethrow)
  return result
}
