import { randomBytes } from 'node:crypto'
import type { DocumentReference, Firestore } from 'firebase-admin/firestore'
import type { CompanyCreateResponse, Invite } from '@gl12/crm-contract'
import type { CrmDeps } from './context.js'
import { NEUTRAL_COLOR, PIPELINE_TEMPLATES, PRIVATE_COMPANIES, PRIVATE_PIPELINE_SUGGESTIONS, defaultSettings } from './editions.js'
import { newStageId } from './pipelines.js'
import { auditEntry, mapFirestoreError } from './repo.js'
import { INVITE_TTL_MS, newInviteCode } from './team.js'
import { AUDIT_COLLECTION, CrmError, type AuthenticatedUser, type Doc } from './types.js'
import { normalizeText, parseCompanyCreate } from './validate.js'

const slug = (name: string) => normalizeText(name).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'empresa'

/**
 * Edição universal — POST /platform/companies (só administradores da plataforma, env PLATFORM_ADMIN_UIDS).
 * Cria, num único lote: empresa + configurações + funil do modelo escolhido + convite do primeiro admin
 * (+ auditoria de cada item na empresa nova). O admin da plataforma NÃO vira membro da empresa.
 */
export async function createCompany(deps: CrmDeps, user: AuthenticatedUser, body: unknown): Promise<CompanyCreateResponse> {
  if (deps.edition !== 'universal') throw new CrmError(404, 'Não encontrado.')
  if (!deps.platformAdminUids.has(user.uid)) throw new CrmError(403, 'Só o administrador da plataforma cria empresas.')
  const input = parseCompanyCreate(body)
  const { db } = deps
  const now = deps.now()
  const at = now.toISOString()
  const companyId = `${slug(input.name)}-${randomBytes(4).toString('hex')}`
  const actor = { uid: user.uid, companyId }
  const base = { companyId, createdAt: at, updatedAt: at, createdBy: user.uid }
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
    ['crm_settings', companyId, { ...base, ...defaultSettings(branding) }],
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
 * Edição privada — seed idempotente: cria as 3 empresas fixas (crm_companies), as configurações padrão e,
 * se a empresa ainda não tiver funil, o funil SUGERIDO (marcado `suggested: true`, editável).
 * Não cria contato, negócio nem nenhum dado de exemplo. Rodar de novo não duplica nada.
 */
export async function seedPrivateCompanies(db: Firestore, opts: { actorUid?: string; now?: Date } = {}) {
  const actorUid = opts.actorUid ?? 'seed-script'
  const now = opts.now ?? new Date()
  const at = now.toISOString()
  const report: Array<{ companyId: string; created: string[] }> = []
  for (const [companyId, fixed] of Object.entries(PRIVATE_COMPANIES)) {
    const created: string[] = []
    const base = { companyId, createdAt: at, updatedAt: at, createdBy: actorUid }
    const actor = { uid: actorUid, companyId }
    await db.runTransaction(async (tx) => {
      const companyRef = db.collection('crm_companies').doc(companyId)
      const settingsRef = db.collection('crm_settings').doc(companyId)
      const [companySnap, settingsSnap, pipelinesSnap] = await Promise.all([
        tx.get(companyRef),
        tx.get(settingsRef),
        tx.get(db.collection('crm_pipelines').where('companyId', '==', companyId).limit(1)),
      ])
      created.length = 0
      const write = (ref: DocumentReference, col: string, data: Doc, label: string) => {
        tx.create(ref, data)
        tx.create(db.collection(AUDIT_COLLECTION).doc(), auditEntry(actor, now, { action: 'create', collection: col as 'crm_companies', docId: ref.id, before: null, after: data }))
        created.push(label)
      }
      if (!companySnap.exists) write(companyRef, 'crm_companies', { ...base, name: fixed.name }, 'empresa')
      if (!settingsSnap.exists) {
        const { branding: _fixed, ...settings } = defaultSettings(fixed.branding) // marca da privada vem do código
        void _fixed
        write(settingsRef, 'crm_settings', { ...base, ...settings }, 'configurações')
      }
      if (pipelinesSnap.empty) {
        const tpl = PRIVATE_PIPELINE_SUGGESTIONS[companyId]
        write(db.collection('crm_pipelines').doc(), 'crm_pipelines', { ...base, name: tpl.name, stages: tpl.stages.map((s) => ({ id: newStageId(), ...s })), isDefault: true, suggested: true }, 'funil sugerido')
      }
    })
    report.push({ companyId, created: [...created] })
  }
  return report
}
