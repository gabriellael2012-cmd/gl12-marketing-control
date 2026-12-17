import type { Firestore, Query } from 'firebase-admin/firestore'
import type { AuthenticatedUser } from '../types/express.js'
import { assertCan, resolveCompany } from './permissions.js'
import {
  AUDIT_COLLECTION,
  CRM_COLLECTIONS,
  CrmError,
  type AuditEntry,
  type CrmCollection,
} from './types.js'

type Doc = Record<string, unknown>
// Campos controlados pelo servidor: nunca aceitos do cliente.
const PROTECTED = ['companyId', 'createdAt', 'createdBy', 'updatedAt', 'id']

// Dados pessoais não vão para a auditoria (assim apagar um contato a pedido, LGPD, não deixa rastro
// dos dados dele em crm_audit, que é só-inserção). A auditoria guarda QUAIS campos mudaram e o resto.
const PII: Partial<Record<CrmCollection, string[]>> = {
  crm_contacts: ['name', 'searchName', 'phone', 'email', 'instagram', 'companyName', 'jobTitle', 'city'],
  crm_activities: ['text'],
}
function mask(collection: CrmCollection, d: Doc | null): Doc | null {
  if (!d) return d
  const out: Doc = { ...d }
  for (const k of PII[collection] ?? []) if (k in out) out[k] = '[dado pessoal]'
  return out
}
function clean(data: Doc): Doc {
  const out: Doc = {}
  for (const [k, v] of Object.entries(data)) if (!PROTECTED.includes(k) && v !== undefined) out[k] = v
  return out
}
function checkCollection(c: string): asserts c is CrmCollection {
  if (!(CRM_COLLECTIONS as readonly string[]).includes(c)) throw new CrmError(400, 'Coleção inválida.')
}

/**
 * Repositório do CRM escopado por empresa. Todas as leituras filtram por companyId e todas
 * as escritas gravam companyId vindo do usuário autenticado + uma entrada em crm_audit
 * (no mesmo batch: ou grava as duas coisas, ou nenhuma).
 * `now` é injetável para testes.
 */
export function crmRepo(db: Firestore, user: AuthenticatedUser, requestedCompanyId?: string, now: () => Date = () => new Date()) {
  const companyId = resolveCompany(user, requestedCompanyId)

  const audit = (a: Omit<AuditEntry, 'companyId' | 'actorUid' | 'at'>): AuditEntry => ({
    ...a,
    companyId,
    actorUid: user.uid,
    at: now().toISOString(),
  })

  // Documento de outra empresa responde "não encontrado" (não revela que existe).
  async function load(collection: CrmCollection, id: string) {
    const ref = db.collection(collection).doc(id)
    const snap = await ref.get()
    if (!snap.exists || snap.data()?.companyId !== companyId) throw new CrmError(404, 'Não encontrado.')
    return { ref, data: snap.data() as Doc }
  }

  return {
    companyId,

    async create(collection: string, data: Doc): Promise<Doc & {id: string}> {
      checkCollection(collection)
      assertCan(user, collection, 'write')
      const ref = db.collection(collection).doc()
      const at = now().toISOString()
      const doc = { ...clean(data), companyId, createdAt: at, updatedAt: at, createdBy: user.uid }
      const batch = db.batch()
      batch.create(ref, doc)
      batch.create(db.collection(AUDIT_COLLECTION).doc(), audit({ action: 'create', collection, docId: ref.id, before: null, after: mask(collection, doc) }))
      await batch.commit()
      return { id: ref.id, ...doc }
    },

    async get(collection: string, id: string): Promise<Doc & {id: string}> {
      checkCollection(collection)
      assertCan(user, collection, 'read')
      const { data } = await load(collection, id)
      return { id, ...data }
    },

    async list(collection: string, limit = 50): Promise<Array<Doc & {id: string}>> {
      checkCollection(collection)
      assertCan(user, collection, 'read')
      const snap = await db.collection(collection).where('companyId', '==', companyId).limit(Math.min(Math.max(1, limit), 200)).get()
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    },

    async update(collection: string, id: string, patch: Doc): Promise<Doc & {id: string}> {
      checkCollection(collection)
      assertCan(user, collection, 'write')
      const { ref, data: before } = await load(collection, id)
      const after = { ...before, ...clean(patch), updatedAt: now().toISOString() }
      const batch = db.batch()
      batch.set(ref, after)
      batch.create(db.collection(AUDIT_COLLECTION).doc(), audit({ action: 'update', collection, docId: id, before: mask(collection, before), after: mask(collection, after) }))
      await batch.commit()
      return { id, ...after }
    },

    async remove(collection: string, id: string) {
      checkCollection(collection)
      assertCan(user, collection, 'delete')
      const { ref, data: before } = await load(collection, id)
      const batch = db.batch()
      batch.delete(ref)
      batch.create(db.collection(AUDIT_COLLECTION).doc(), audit({ action: 'delete', collection, docId: id, before: mask(collection, before), after: null }))
      await batch.commit()
    },

    /** Consulta já escopada pela empresa: `build` só acrescenta filtros/ordem/limite. */
    async query(collection: string, build: (q: Query) => Query): Promise<Array<Doc & {id: string}>> {
      checkCollection(collection)
      assertCan(user, collection, 'read')
      const snap = await build(db.collection(collection).where('companyId', '==', companyId)).get()
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    },

    /** Apaga em lote (ex.: atividades de um contato apagado). Cada item gera auditoria. */
    async removeWhere(collection: string, build: (q: Query) => Query) {
      checkCollection(collection)
      assertCan(user, collection, 'delete')
      const snap = await build(db.collection(collection).where('companyId', '==', companyId)).get()
      for (const d of snap.docs) {
        const batch = db.batch()
        batch.delete(d.ref)
        batch.create(db.collection(AUDIT_COLLECTION).doc(), audit({ action: 'delete', collection, docId: d.id, before: mask(collection, d.data()), after: null }))
        await batch.commit()
      }
      return snap.size
    },

    /** Auditoria da própria empresa; só admin. Sem update/delete em nenhum lugar. */
    async listAudit(limit = 100) {
      if (user.role !== 'admin') throw new CrmError(403, 'Sem permissão para esta ação.')
      const snap = await db.collection(AUDIT_COLLECTION).where('companyId', '==', companyId).limit(Math.min(limit, 500)).get()
      return snap.docs.map((d) => d.data() as AuditEntry)
    },
  }
}
