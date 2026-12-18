import { randomBytes } from 'node:crypto'
import type { DocumentReference, Firestore } from 'firebase-admin/firestore'
import type { CompanyCreateInput, CompanyCreateResponse, Invite, PlatformCompany } from '@gl12/crm-contract'
import { readCompany, type CrmDeps } from './context.js'
import { NEUTRAL_COLOR, PIPELINE_TEMPLATES, PRIVATE_COMPANIES, PRIVATE_LOST_REASONS, PRIVATE_PIPELINE_SUGGESTIONS, defaultSettings } from './editions.js'
import { newStageId } from './pipelines.js'
import { auditEntry, mapFirestoreError } from './repo.js'
import { INVITE_TTL_MS, newInviteCode } from './team.js'
import { AUDIT_COLLECTION, CrmError, USERS_COLLECTION, type AuthenticatedUser, type Doc } from './types.js'
import { normalizeText, parseCompanyCreate } from './validate.js'

const slug = (name: string) => normalizeText(name).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'empresa'

/**
 * Cria, num único lote: empresa + configurações (com os motivos de perda padrão do modelo) + funil do modelo
 * escolhido + convite do primeiro admin
 * (+ auditoria de cada item na empresa nova). Usado pela rota da plataforma e pelo script `novo-cliente`.
 * Nada de dado de exemplo: nenhum contato, negócio ou tarefa.
 */
export async function provisionCompany(db: Firestore, input: CompanyCreateInput, opts: { actorUid: string; now?: Date }): Promise<CompanyCreateResponse> {
  const now = opts.now ?? new Date()
  const at = now.toISOString()
  const companyId = `${slug(input.name)}-${randomBytes(4).toString('hex')}`
  const actor = { uid: opts.actorUid, companyId }
  const base = { companyId, createdAt: at, updatedAt: at, createdBy: opts.actorUid }
  const branding = {
    displayName: input.branding?.displayName || input.name,
    primaryColor: input.branding?.primaryColor || NEUTRAL_COLOR,
    ...(input.branding?.logoUrl ? { logoUrl: input.branding.logoUrl } : {}),
  }
  const tpl = PIPELINE_TEMPLATES[input.pipelineTemplate]
  const pipelineRef = db.collection('crm_pipelines').doc()
  const inviteRef = db.collection('crm_invites').doc()
  const docs: Array<[string, string, Doc]> = [
    ['crm_companies', companyId, { ...base, name: input.name }],
    ['crm_settings', companyId, { ...base, ...defaultSettings(branding), lostReasons: [...tpl.lostReasons] }],
    ['crm_pipelines', pipelineRef.id, { ...base, name: tpl.name, stages: tpl.stages.map((s) => ({ id: newStageId(), ...s })), isDefault: true, suggested: true }],
    ['crm_invites', inviteRef.id, { ...base, email: input.firstAdminEmail, role: 'admin', code: newInviteCode(), expiresAt: new Date(now.getTime() + INVITE_TTL_MS).toISOString(), revoked: false }],
  ]
  const batch = db.batch()
  for (const [col, id, data] of docs) {
    batch.create(db.collection(col).doc(id), data)
    batch.create(db.collection(AUDIT_COLLECTION).doc(), auditEntry(actor, now, { action: 'create', collection: col as 'crm_companies', docId: id, before: null, after: data }))
  }
  await batch.commit().catch(mapFirestoreError)
  const inviteData = docs[3][2]
  return { companyId, invite: { id: inviteRef.id, ...(inviteData as Omit<Invite, 'id'>) } }
}

/**
 * Edição universal — POST /platform/companies (só administradores da plataforma, env PLATFORM_ADMIN_UIDS).
 * O admin da plataforma NÃO vira membro da empresa criada.
 */
export async function createCompany(deps: CrmDeps, user: AuthenticatedUser, body: unknown): Promise<CompanyCreateResponse> {
  if (deps.edition !== 'universal') throw new CrmError(404, 'Não encontrado.')
  if (!deps.platformAdminUids.has(user.uid)) throw new CrmError(403, 'Só o administrador da plataforma cria empresas.')
  return provisionCompany(deps.db, parseCompanyCreate(body), { actorUid: user.uid, now: deps.now() })
}

const MAX_PLATFORM_COMPANIES = 500

/**
 * Edição universal — GET /platform/companies (só administradores da plataforma): empresas mais recentes primeiro,
 * com marca, número de membros e de convites pendentes. Não lê contatos, negócios nem nenhum dado comercial.
 */
export async function listCompanies(deps: CrmDeps, user: AuthenticatedUser): Promise<PlatformCompany[]> {
  if (deps.edition !== 'universal') throw new CrmError(404, 'Não encontrado.')
  if (!deps.platformAdminUids.has(user.uid)) throw new CrmError(403, 'Só o administrador da plataforma vê a lista de empresas.')
  const snap = await deps.db.collection('crm_companies').orderBy('createdAt', 'desc').limit(MAX_PLATFORM_COMPANIES).get()
  const nowIso = deps.now().toISOString()
  return Promise.all(snap.docs.filter((d) => d.get('companyId') === d.id).map(async (d) => {
    const [company, members, invites] = await Promise.all([
      readCompany(deps, d.id),
      deps.db.collection(USERS_COLLECTION).where('companyIds', 'array-contains', d.id).count().get(),
      deps.db.collection('crm_invites').where('companyId', '==', d.id).limit(200).get(),
    ])
    const pendingInvites = invites.docs.filter((i) => i.get('revoked') !== true && !i.get('acceptedAt') && String(i.get('expiresAt')) > nowIso).length
    return { id: d.id, name: company.name, branding: company.settings.branding, createdAt: String(d.get('createdAt')), memberCount: members.data().count, pendingInvites }
  }))
}

/**
 * Edição privada — seed idempotente: cria as 3 empresas fixas (crm_companies), as configurações padrão (com os
 * motivos de perda de docs/crm-funis/) e, se a empresa ainda não tiver funil, o funil APROVADO pelo dono em
 * 17/12/2026 (`suggested: false`, editável no app). Não cria contato, negócio nem nenhum dado de exemplo. Rodar de
 * novo não duplica nem altera nada.
 *
 * `reapplySuggested` (flag `--reaplicar-sugestoes` do seed): para bancos semeados antes da aprovação. Troca pelo
 * funil aprovado SÓ o funil que ainda está como sugestão antiga (`suggested: true`) e não tem negócio; e preenche
 * os motivos de perda SÓ se a lista estiver vazia. Funil com `suggested: false` (aprovado ou editado no app) nunca
 * é tocado.
 */
export async function seedPrivateCompanies(db: Firestore, opts: { actorUid?: string; now?: Date; reapplySuggested?: boolean } = {}) {
  const actorUid = opts.actorUid ?? 'seed-script'
  const now = opts.now ?? new Date()
  const at = now.toISOString()
  const report: Array<{ companyId: string; created: string[]; updated: string[]; kept: string[] }> = []
  for (const [companyId, fixed] of Object.entries(PRIVATE_COMPANIES)) {
    const created: string[] = []
    const updated: string[] = []
    const kept: string[] = []
    const base = { companyId, createdAt: at, updatedAt: at, createdBy: actorUid }
    const actor = { uid: actorUid, companyId }
    const tpl = PRIVATE_PIPELINE_SUGGESTIONS[companyId]
    const lostReasons = PRIVATE_LOST_REASONS[companyId] ?? []
    await db.runTransaction(async (tx) => {
      const companyRef = db.collection('crm_companies').doc(companyId)
      const settingsRef = db.collection('crm_settings').doc(companyId)
      const [companySnap, settingsSnap, pipelinesSnap] = await Promise.all([
        tx.get(companyRef),
        tx.get(settingsRef),
        tx.get(db.collection('crm_pipelines').where('companyId', '==', companyId)),
      ])
      const suggestedPipe = opts.reapplySuggested ? pipelinesSnap.docs.find((d) => d.get('suggested') === true) : undefined
      const pipeHasDeals = suggestedPipe
        ? !(await tx.get(db.collection('crm_deals').where('companyId', '==', companyId).where('pipelineId', '==', suggestedPipe.id).limit(1))).empty
        : false
      created.length = 0
      updated.length = 0
      kept.length = 0
      const write = (ref: DocumentReference, col: string, data: Doc, label: string) => {
        tx.create(ref, data)
        tx.create(db.collection(AUDIT_COLLECTION).doc(), auditEntry(actor, now, { action: 'create', collection: col as 'crm_companies', docId: ref.id, before: null, after: data }))
        created.push(label)
      }
      const change = (ref: DocumentReference, col: string, before: Doc, changes: Doc, label: string) => {
        const after = { ...before, ...changes, updatedAt: at }
        tx.update(ref, { ...changes, updatedAt: at })
        tx.create(db.collection(AUDIT_COLLECTION).doc(), auditEntry(actor, now, { action: 'update', collection: col as 'crm_companies', docId: ref.id, before, after }))
        updated.push(label)
      }
      if (!companySnap.exists) write(companyRef, 'crm_companies', { ...base, name: fixed.name }, 'empresa')
      if (!settingsSnap.exists) {
        const { branding: _fixed, ...settings } = defaultSettings(fixed.branding) // marca da privada vem do código
        void _fixed
        write(settingsRef, 'crm_settings', { ...base, ...settings, lostReasons: [...lostReasons] }, 'configurações')
      } else if (opts.reapplySuggested) {
        const current = settingsSnap.get('lostReasons')
        if (Array.isArray(current) && current.length > 0) kept.push('motivos de perda (já preenchidos)')
        else change(settingsRef, 'crm_settings', settingsSnap.data() as Doc, { lostReasons: [...lostReasons] }, 'motivos de perda')
      }
      const stages = () => tpl.stages.map((st) => ({ id: newStageId(), ...st }))
      if (pipelinesSnap.empty) {
        write(db.collection('crm_pipelines').doc(), 'crm_pipelines', { ...base, name: tpl.name, stages: stages(), isDefault: true, suggested: false }, 'funil')
      } else if (opts.reapplySuggested) {
        if (!suggestedPipe) kept.push('funil (aprovado ou editado no app)')
        else if (pipeHasDeals) kept.push('funil antigo (já tem negócios)')
        else change(suggestedPipe.ref, 'crm_pipelines', suggestedPipe.data() as Doc, { name: tpl.name, stages: stages(), suggested: false }, 'funil')
      }
    })
    report.push({ companyId, created: [...created], updated: [...updated], kept: [...kept] })
  }
  return report
}
