// Adaptador: o núcleo do CRM foi escrito para o Firestore do servidor (Admin SDK). Na edição sem servidor ele roda no
// navegador, com o SDK web do Firebase. Este arquivo oferece ao núcleo o MESMO jeito de usar o banco (só a parte que
// o núcleo usa) por cima do SDK web. Quem decide o que pode é a regra do Firestore (firebase/firestore.rules).
//
// O SDK web é RECEBIDO de quem chama (`sdk`): o site passa o dele, os testes passam o do emulador. Assim o núcleo não
// depende de uma versão específica do pacote `firebase`.
import type * as Web from 'firebase/firestore'
import type { Firestore } from 'firebase-admin/firestore'

export type WebSdk = Pick<
  typeof Web,
  | 'collection'
  | 'doc'
  | 'getDoc'
  | 'getDocs'
  | 'query'
  | 'where'
  | 'orderBy'
  | 'limit'
  | 'startAfter'
  | 'documentId'
  | 'getCountFromServer'
  | 'getAggregateFromServer'
  | 'sum'
  | 'writeBatch'
  | 'runTransaction'
  | 'deleteField'
  | 'serverTimestamp'
  | 'increment'
  | 'setDoc'
  | 'updateDoc'
  | 'deleteDoc'
  | 'Timestamp'
>

type WebDb = Web.Firestore
type AnyDoc = Record<string, unknown>

const isPermissionDenied = (e: unknown) => (e as { code?: unknown })?.code === 'permission-denied'

/**
 * Troca os marcadores do Admin SDK (`FieldValue.delete()`, `FieldValue.serverTimestamp()`) pelos do SDK web.
 * Funciona tanto com o Admin SDK de verdade (testes no Node) quanto com o substituto do navegador
 * (web/admin-firestore.ts), que usa os mesmos nomes.
 */
function webValue(sdk: WebSdk, v: unknown): unknown {
  if (v === null || typeof v !== 'object') return v
  const method = (v as { methodName?: unknown }).methodName
  if (method === 'FieldValue.delete') return sdk.deleteField()
  if (method === 'FieldValue.serverTimestamp') return sdk.serverTimestamp()
  if (Array.isArray(v)) return v.map((x) => webValue(sdk, x))
  const proto = Object.getPrototypeOf(v)
  if (proto !== Object.prototype && proto !== null) return v // Timestamp, etc.
  const out: AnyDoc = {}
  for (const [k, x] of Object.entries(v as AnyDoc)) out[k] = webValue(sdk, x)
  return out
}

export function webFirestore(sdk: WebSdk, db: WebDb): Firestore {
  const conv = (data: AnyDoc) => webValue(sdk, data) as AnyDoc
  const field = (f: string) => (f === '__name__' ? sdk.documentId() : f)

  class DocRef {
    readonly _ref: Web.DocumentReference
    constructor(ref: Web.DocumentReference) { this._ref = ref }
    get id() { return this._ref.id }
    get path() { return this._ref.path }
    async get() {
      try {
        return docSnap(this, await sdk.getDoc(this._ref))
      } catch (e) {
        // A regra esconde o que o usuário não pode ver: para o núcleo, é o mesmo que "não existe".
        if (isPermissionDenied(e)) return missing(this)
        throw e
      }
    }
    set(data: AnyDoc, opts?: { merge?: boolean }) { return sdk.setDoc(this._ref, conv(data), opts?.merge ? { merge: true } : {}) }
    update(data: AnyDoc) { return sdk.updateDoc(this._ref, conv(data)) }
    delete() { return sdk.deleteDoc(this._ref) }
  }

  function docSnap(ref: DocRef, s: Web.DocumentSnapshot) {
    const data = s.exists() ? (s.data() as AnyDoc) : undefined
    return { id: ref.id, ref, exists: s.exists(), data: () => data, get: (f: string) => data?.[f], updateTime: undefined }
  }
  const missing = (ref: DocRef) => ({ id: ref.id, ref, exists: false, data: () => undefined, get: () => undefined, updateTime: undefined })

  class Q {
    readonly _q: Web.Query
    readonly _path: string
    constructor(q: Web.Query, path: string) { this._q = q; this._path = path }
    where(f: string, op: Web.WhereFilterOp, v: unknown) { return new Q(sdk.query(this._q, sdk.where(field(f), op, v)), this._path) }
    orderBy(f: string, dir?: 'asc' | 'desc') { return new Q(sdk.query(this._q, sdk.orderBy(field(f), dir)), this._path) }
    limit(n: number) { return new Q(sdk.query(this._q, sdk.limit(n)), this._path) }
    startAfter(...values: unknown[]) { return new Q(sdk.query(this._q, sdk.startAfter(...values)), this._path) }
    async get() {
      const s = await sdk.getDocs(this._q)
      const docs = s.docs.map((d) => docSnap(new DocRef(d.ref), d))
      return { docs, size: docs.length, empty: docs.length === 0 }
    }
    count() {
      return { get: async () => { const c = (await sdk.getCountFromServer(this._q)).data().count; return { data: () => ({ count: c }) } } }
    }
    aggregate(spec: Record<string, { aggregateType?: string; _field?: unknown }>) {
      return {
        get: async () => {
          const fields: Record<string, ReturnType<WebSdk['sum']>> = {}
          for (const [k, a] of Object.entries(spec)) {
            if (a.aggregateType !== 'sum') throw new Error('Agregação não suportada: ' + String(a.aggregateType))
            fields[k] = sdk.sum(String(a._field))
          }
          const out = (await sdk.getAggregateFromServer(this._q, fields)).data()
          return { data: () => out }
        },
      }
    }
  }

  class ColRef extends Q {
    constructor(path: string) { super(sdk.collection(db, path), path) }
    doc(id?: string) { return new DocRef(id ? sdk.doc(db, this._path, id) : sdk.doc(sdk.collection(db, this._path))) }
  }

  const refOf = (r: unknown) => (r as DocRef)._ref

  function batch() {
    const b = sdk.writeBatch(db)
    return {
      // O SDK web não tem "create": `set` num documento que já existe vira alteração, e a regra recusa
      // (auditoria nunca é alterada; documento crm_* exige rev = anterior + 1).
      create(ref: DocRef, data: AnyDoc) { b.set(refOf(ref), conv(data)); return this },
      set(ref: DocRef, data: AnyDoc, opts?: { merge?: boolean }) { b.set(refOf(ref), conv(data), opts?.merge ? { merge: true } : {}); return this },
      // A checagem "mudou desde a leitura" (lastUpdateTime) é feita pela regra, pelo rev.
      update(ref: DocRef, data: AnyDoc) { b.update(refOf(ref), conv(data)); return this },
      delete(ref: DocRef) { b.delete(refOf(ref)); return this },
      commit: () => b.commit(),
    }
  }

  async function runTransaction<T>(fn: (tx: unknown) => Promise<T>): Promise<T> {
    return sdk.runTransaction(db, async (t) => {
      const tx = {
        async get(target: DocRef | Q | { get(): Promise<unknown> }) {
          // contagem (`query.count()`): fora da transação (o SDK web não conta dentro dela)
          if (!(target instanceof DocRef) && !(target instanceof Q)) return target.get()
          if (target instanceof DocRef) {
            try {
              return docSnap(target, await t.get(target._ref))
            } catch (e) {
              if (isPermissionDenied(e)) return missing(target)
              throw e
            }
          }
          // O SDK web não lê consultas dentro de transação: lê fora e relê cada documento dentro (assim a
          // transação repete se algum deles mudar).
          const r = await target.get()
          const docs = []
          for (const d of r.docs) docs.push(docSnap(d.ref, await t.get(d.ref._ref)))
          return { docs, size: docs.length, empty: docs.length === 0 }
        },
        create(ref: DocRef, data: AnyDoc) { t.set(ref._ref, conv(data)); return tx },
        set(ref: DocRef, data: AnyDoc, opts?: { merge?: boolean }) { t.set(ref._ref, conv(data), opts?.merge ? { merge: true } : {}); return tx },
        update(ref: DocRef, data: AnyDoc) { t.update(ref._ref, conv(data)); return tx },
        delete(ref: DocRef) { t.delete(ref._ref); return tx },
      }
      return fn(tx)
    })
  }

  const api = {
    collection: (path: string) => new ColRef(path),
    doc: (path: string) => new DocRef(sdk.doc(db, path)),
    getAll: (...refs: DocRef[]) => Promise.all(refs.map((r) => r.get())),
    batch,
    runTransaction,
  }
  return api as unknown as Firestore
}
