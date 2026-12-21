import { AggregateField, FieldValue, type DocumentReference, type Firestore, type Precondition, type Query, type Timestamp, type Transaction } from 'firebase-admin/firestore'
import { randomId } from './ids.js'
import { assertCan } from './permissions.js'
import {
  AUDIT_COLLECTION,
  CRM_COLLECTIONS,
  CrmError,
  notFound,
  type Actor,
  type AuditTarget,
  type CrmCollection,
  type Doc,
  type InternalAuditEntry,
  type WithId,
} from './types.js'

// Campos controlados pelo servidor: nunca aceitos do cliente.
const PROTECTED = ['companyId', 'createdAt', 'createdBy', 'updatedAt', 'id', 'rev']

/**
 * Dados pessoais (e segredos) não vão para a auditoria: assim apagar um contato a pedido (LGPD) não deixa
 * rastro dos dados dele em crm_audit, que é só-inserção. A auditoria guarda QUAIS campos mudaram e o resto.
 * Textos livres que costumam citar pessoas (título de tarefa/negócio, notas) também são mascarados.
 */
export const PII_MASK = '[dado pessoal]'
const PII: Partial<Record<AuditTarget, string[]>> = {
  crm_contacts: ['name', 'searchName', 'phone', 'email', 'instagram', 'companyName', 'jobTitle', 'city', 'consent.text'],
  crm_activities: ['text'],
  crm_deals: ['contactName', 'title', 'productInterest', 'lostReason'],
  crm_tasks: ['title'],
  crm_invites: ['email', 'acceptedEmail'],
  crm_suggestions: ['reason'],
  users: ['email', 'displayName'],
}
const SECRET: Partial<Record<AuditTarget, string[]>> = { crm_invites: ['code'] }

/** Campo pode ser de primeiro nível ("email") ou aninhado ("consent.text"); vale também a chave já achatada. */
function maskPath(out: Doc, path: string, mask: string, skipEmpty: boolean) {
  const hide = (o: Doc, k: string) => { if (k in o && !(skipEmpty && (o[k] === '' || o[k] === undefined))) o[k] = mask }
  hide(out, path)
  const [head, ...rest] = path.split('.')
  if (!rest.length) return
  const inner = out[head]
  if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
    const copy: Doc = { ...(inner as Doc) }
    maskPath(copy, rest.join('.'), mask, skipEmpty)
    out[head] = copy
  }
}

export function maskForAudit(collection: AuditTarget, d: Doc | null): Doc | null {
  if (!d) return d
  const out: Doc = { ...d }
  for (const k of PII[collection] ?? []) maskPath(out, k, PII_MASK, true)
  for (const k of SECRET[collection] ?? []) maskPath(out, k, '[segredo]', false)
  return out
}

export function cleanInput(data: Doc): Doc {
  const out: Doc = {}
  for (const [k, v] of Object.entries(data)) if (!PROTECTED.includes(k) && v !== undefined) out[k] = v
  return out
}

function checkCollection(c: string): asserts c is CrmCollection {
  if (!(CRM_COLLECTIONS as readonly string[]).includes(c)) throw new CrmError(400, 'Coleção inválida.')
}

export function auditEntry(actor: Pick<Actor, 'uid' | 'companyId'>, at: Date, a: Omit<InternalAuditEntry, 'companyId' | 'actorUid' | 'at'>): InternalAuditEntry {
  return {
    ...a,
    before: maskForAudit(a.collection, a.before),
    after: maskForAudit(a.collection, a.after),
    companyId: actor.companyId,
    actorUid: actor.uid,
    at: at.toISOString(),
  }
}

/** Converte falhas de concorrência do Firestore em 409 (alguém alterou o registro ao mesmo tempo). */
export function mapFirestoreError(e: unknown): never {
  const code = (e as { code?: unknown })?.code
  if (code === 9 || code === 10 || code === 'failed-precondition' || code === 'aborted')
    throw new CrmError(409, 'O registro foi alterado ao mesmo tempo por outra pessoa. Recarregue e tente de novo.')
  if (code === 6 || code === 'already-exists') throw new CrmError(409, 'Registro já existe.')
  // Edição sem servidor: a regra do Firestore recusou (sem permissão, login antigo ou versão desatualizada).
  if (code === 7 || code === 'permission-denied') throw new CrmError(403, 'Sem permissão para esta ação (ou o registro mudou: recarregue e tente de novo).')
  if (code === 'not-found') throw new CrmError(404, 'Não encontrado.')
  throw e
}

type Loaded = { ref: DocumentReference; data: Doc; updateTime?: Timestamp }
/** O que um lote (WriteBatch) e uma transação têm em comum: as escritas do Writer valem para os dois. */
type Sink = {
  create(ref: DocumentReference, data: Doc): unknown
  update(ref: DocumentReference, data: Doc, precondition?: Precondition): unknown
  delete(ref: DocumentReference): unknown
}
type Op = (b: Sink) => void
/** Leituras dentro de uma transação (`repo.transaction`): escopadas pela empresa, como as de fora. */
export type TxRepo = {
  load(collection: CrmCollection, id: string): Promise<Loaded>
  count(collection: CrmCollection, build: (q: Query) => Query): Promise<number>
  writer(): Writer
}
/** Lote de escritas: cada operação de dados vai junto com a sua linha de auditoria. */
export type Writer = ReturnType<ReturnType<typeof crmRepo>['writer']>

/**
 * Repositório do CRM escopado por empresa. Todas as leituras filtram por companyId e todas
 * as escritas gravam companyId vindo do ator (empresa resolvida a partir do usuário autenticado)
 * + uma entrada em crm_audit no mesmo batch (ou grava as duas coisas, ou nenhuma).
 * `now` é injetável para testes.
 */
export type CrmRepoOptions = {
  /**
   * Itens (documento + auditoria) por lote ao gravar fora de transação. Servidor: 200. Edição sem servidor: poucos,
   * porque o Firebase limita as consultas que a regra faz por lote (ver docs/CRM_SEM_SERVIDOR.md).
   */
  maxItemsPerBatch?: number
}

/**
 * Id da auditoria amarrada ao documento: `{coleção}~{id}~{rev}` (exclusão: rev + 1). A regra do Firestore da edição
 * sem servidor só aceita a gravação se esta linha vier no mesmo lote; no servidor serve como trava extra.
 */
export const auditDocId = (collection: string, id: string, rev: number) => `${collection}~${id}~${rev}`
/** Auditoria sem documento (exportação, importação, sair dos aparelhos). */
export const freeAuditDocId = () => `free~${randomId(12)}`
/** Revisão do documento: a criação usa a hora em ms (um id recriado nunca esbarra em auditoria antiga); cada alteração soma 1. */
export const nextRev = (data: Doc) => (typeof data.rev === 'number' && Number.isFinite(data.rev) ? data.rev : 0) + 1

export function crmRepo(db: Firestore, actor: Actor, now: () => Date = () => new Date(), opts: CrmRepoOptions = {}) {
  const { companyId } = actor
  const maxItems = Math.max(1, opts.maxItemsPerBatch ?? 200)
  const auditRef = (id: string) => db.collection(AUDIT_COLLECTION).doc(id)
  // `ts` = hora do SERVIDOR do Firestore (a regra confere); `at` (texto) fica para exibição e compatibilidade.
  const audit = (a: Omit<InternalAuditEntry, 'companyId' | 'actorUid' | 'at'>) => ({ ...auditEntry(actor, now(), a), ts: FieldValue.serverTimestamp() })

  // Documento de outra empresa responde "não encontrado" (não revela que existe).
  async function load(collection: CrmCollection, id: string): Promise<Loaded> {
    if (typeof id !== 'string' || !id || id.length > 200 || id.includes('/')) throw notFound()
    const ref = db.collection(collection).doc(id)
    const snap = await ref.get()
    if (!snap.exists || snap.data()?.companyId !== companyId) throw notFound()
    return { ref, data: snap.data() as Doc, updateTime: snap.updateTime }
  }

  const scoped = (collection: CrmCollection) => db.collection(collection).where('companyId', '==', companyId)

  /** `trusted`: coleções fora da matriz (equipe da edição sem servidor); quem chama já conferiu a permissão. */
  function writer(wopts: { trusted?: boolean } = {}) {
    const ops: Op[] = []
    let writes = 0
    const check = (collection: string, action: 'write' | 'delete') => {
      if (wopts.trusted) return
      checkCollection(collection)
      assertCan(actor, collection, action)
    }
    const w = {
      get size() { return writes },
      create(collection: string, data: Doc, opts: { id?: string } = {}): WithId {
        check(collection, 'write')
        const ref = opts.id ? db.collection(collection).doc(opts.id) : db.collection(collection).doc()
        const at = now().toISOString()
        const rev = now().getTime()
        const doc = { ...cleanInput(data), companyId, createdAt: at, updatedAt: at, createdBy: actor.uid, rev }
        ops.push((b) => {
          b.create(ref, doc)
          b.create(auditRef(auditDocId(collection, ref.id, rev)), audit({ action: 'create', collection: collection as AuditTarget, docId: ref.id, before: null, after: doc }))
        })
        writes += 2
        return { id: ref.id, ...doc }
      },
      /** Atualiza só os campos enviados; falha (409) se o documento mudou desde a leitura (`loaded.updateTime`). */
      update(collection: string, loaded: Loaded, patch: Doc, opts: { unset?: string[] } = {}): WithId {
        check(collection, 'write')
        const changes = cleanInput(patch)
        const unset = (opts.unset ?? []).filter((k) => !PROTECTED.includes(k) && k in loaded.data)
        const at = now().toISOString()
        const rev = nextRev(loaded.data)
        const after: Doc = { ...loaded.data, ...changes, updatedAt: at, rev }
        for (const k of unset) delete after[k]
        const fields: Doc = { ...changes, updatedAt: at, rev }
        for (const k of unset) fields[k] = FieldValue.delete()
        ops.push((b) => {
          if (loaded.updateTime) b.update(loaded.ref, fields, { lastUpdateTime: loaded.updateTime })
          else b.update(loaded.ref, fields)
          b.create(auditRef(auditDocId(collection, loaded.ref.id, rev)), audit({ action: 'update', collection: collection as AuditTarget, docId: loaded.ref.id, before: loaded.data, after }))
        })
        writes += 2
        return { id: loaded.ref.id, ...after }
      },
      /** `ownerOverride`: o serviço já confirmou que o ator é o dono (ex.: atendente apagando a própria tarefa). */
      remove(collection: string, loaded: Loaded, opts: { ownerOverride?: boolean } = {}) {
        if (!opts.ownerOverride) check(collection, 'delete')
        else if (!wopts.trusted) checkCollection(collection)
        const rev = nextRev(loaded.data)
        ops.push((b) => {
          b.delete(loaded.ref)
          b.create(auditRef(auditDocId(collection, loaded.ref.id, rev)), audit({ action: 'delete', collection: collection as AuditTarget, docId: loaded.ref.id, before: loaded.data, after: null }))
        })
        writes += 2
      },
      /** Só auditoria (ex.: exportação LGPD, resumo de importação). */
      log(target: AuditTarget, docId: string, action: InternalAuditEntry['action'], before: Doc | null, after: Doc | null) {
        ops.push((b) => { b.create(auditRef(freeAuditDocId()), audit({ action, collection: target, docId, before, after })) })
        writes += 1
      },
      /** Põe as escritas numa transação (tudo ou nada; limite do Firestore: 500 escritas). */
      applyTo(tx: Transaction) {
        if (writes > 500) throw new CrmError(409, 'Operação grande demais para uma única transação.')
        for (const op of ops) op(tx as unknown as Sink)
        ops.length = 0
        writes = 0
      },
      /** Grava tudo. Até `maxItemsPerBatch` itens é atômico (um lote); acima disso, é dividido em lotes sequenciais. */
      async commit() {
        const chunks: Op[][] = [[]]
        for (const op of ops) {
          if (chunks[chunks.length - 1].length >= maxItems) chunks.push([])
          chunks[chunks.length - 1].push(op)
        }
        for (const chunk of chunks) {
          if (!chunk.length) continue
          const b = db.batch()
          for (const op of chunk) op(b as unknown as Sink)
          await b.commit().catch(mapFirestoreError)
        }
        ops.length = 0
        writes = 0
      },
    }
    return w
  }

  return {
    companyId,
    actor,
    now,
    load,
    writer,

    async create(collection: string, data: Doc, opts: { id?: string } = {}): Promise<WithId> {
      const w = writer()
      const doc = w.create(collection, data, opts)
      await w.commit()
      return doc
    },

    async get(collection: string, id: string): Promise<WithId> {
      checkCollection(collection)
      assertCan(actor, collection, 'read')
      const { data } = await load(collection, id)
      return { id, ...data }
    },

    async list(collection: string, limit = 50): Promise<WithId[]> {
      checkCollection(collection)
      assertCan(actor, collection, 'read')
      const snap = await scoped(collection).limit(Math.min(Math.max(1, limit), 500)).get()
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    },

    async update(collection: string, id: string, patch: Doc, opts: { unset?: string[] } = {}): Promise<WithId> {
      checkCollection(collection)
      assertCan(actor, collection, 'write')
      const loaded = await load(collection, id)
      const w = writer()
      const after = w.update(collection, loaded, patch, opts)
      await w.commit()
      return after
    },

    /**
     * Transação: as leituras feitas por `t.load`/`t.count` e as escritas dos writers de `t.writer()` valem juntas
     * (o Firestore repete a função se algum documento lido mudar antes de gravar). A função pode rodar mais de uma vez.
     */
    async transaction<T>(fn: (t: TxRepo) => Promise<T>): Promise<T> {
      return db.runTransaction(async (tx) => {
        const writers: Writer[] = []
        const t: TxRepo = {
          async load(collection, id) {
            if (typeof id !== 'string' || !id || id.length > 200 || id.includes('/')) throw notFound()
            const ref = db.collection(collection).doc(id)
            const snap = await tx.get(ref)
            if (!snap.exists || snap.data()?.companyId !== companyId) throw notFound()
            return { ref, data: snap.data() as Doc, updateTime: snap.updateTime }
          },
          async count(collection, build) {
            assertCan(actor, collection, 'read')
            return (await tx.get(build(scoped(collection)).count())).data().count
          },
          writer() {
            const w = writer()
            writers.push(w)
            return w
          },
        }
        const out = await fn(t)
        for (const w of writers) w.applyTo(tx)
        return out
      }).catch((e: unknown) => (e instanceof CrmError ? Promise.reject(e) : mapFirestoreError(e)))
    },

    async remove(collection: string, id: string) {
      checkCollection(collection)
      assertCan(actor, collection, 'delete')
      const loaded = await load(collection, id)
      const w = writer()
      w.remove(collection, loaded)
      await w.commit()
    },

    /** Consulta já escopada pela empresa: `build` só acrescenta filtros/ordem/limite. */
    async query(collection: string, build: (q: Query) => Query = (q) => q): Promise<WithId[]> {
      checkCollection(collection)
      assertCan(actor, collection, 'read')
      const snap = await build(scoped(collection)).get()
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    },

    /** Mesmo que `query`, mas devolve o necessário para atualizar com controle de concorrência. */
    async queryLoaded(collection: string, build: (q: Query) => Query): Promise<Loaded[]> {
      checkCollection(collection)
      assertCan(actor, collection, 'read')
      const snap = await build(scoped(collection)).get()
      return snap.docs.map((d) => ({ ref: d.ref, data: d.data(), updateTime: d.updateTime }))
    },

    /** Contagem no servidor (agregação do Firestore: não baixa os documentos). */
    async count(collection: string, build: (q: Query) => Query = (q) => q): Promise<number> {
      checkCollection(collection)
      assertCan(actor, collection, 'read')
      const snap = await build(scoped(collection)).count().get()
      return snap.data().count
    },

    /** Soma no servidor (agregação do Firestore). Documentos sem o campo numérico não entram. */
    async sum(collection: string, field: string, build: (q: Query) => Query = (q) => q): Promise<number> {
      checkCollection(collection)
      assertCan(actor, collection, 'read')
      const snap = await build(scoped(collection)).aggregate({ total: AggregateField.sum(field) }).get()
      return Number(snap.data().total ?? 0)
    },

    /** Apaga em lote (ex.: atividades de um contato apagado). Cada item gera auditoria. */
    async removeWhere(collection: string, build: (q: Query) => Query) {
      checkCollection(collection)
      assertCan(actor, collection, 'delete')
      const snap = await build(scoped(collection)).get()
      const w = writer()
      for (const d of snap.docs) w.remove(collection, { ref: d.ref, data: d.data() })
      await w.commit()
      return snap.size
    },

    /** Auditoria da própria empresa, mais recente primeiro; só admin. Sem update/delete em nenhum lugar. */
    async listAudit(p: { limit?: number; after?: string } = {}) {
      if (actor.role !== 'admin') throw new CrmError(403, 'Sem permissão para esta ação.')
      const limit = Math.min(Math.max(1, p.limit ?? 50), 200)
      let q: Query = db.collection(AUDIT_COLLECTION).where('companyId', '==', companyId).orderBy('at', 'desc').orderBy('__name__', 'desc')
      if (p.after) {
        const sep = p.after.lastIndexOf('|')
        if (sep < 1) throw new CrmError(400, 'Cursor inválido.')
        q = q.startAfter(p.after.slice(0, sep), p.after.slice(sep + 1))
      }
      const snap = await q.limit(limit + 1).get()
      const docs = snap.docs.slice(0, limit)
      const items = docs.map((d) => ({ id: d.id, ...(d.data() as InternalAuditEntry) }))
      const last = items[items.length - 1]
      return { items, next: snap.size > limit && last ? `${last.at}|${last.id}` : null }
    },
  }
}
export type CrmRepo = ReturnType<typeof crmRepo>
