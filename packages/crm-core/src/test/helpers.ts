// Utilitários de teste: emulador do Firestore, app HTTP de teste, usuários e a checagem de índices compostos.
// Só roda contra o EMULADOR (nunca contra o Firestore real).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { after } from 'node:test'
import express from 'express'
import { getApps, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { createRequireAuth, type VerifiedToken } from '../auth.js'
import { createCrmRouter, type CrmRouterOptions } from '../router.js'
import type { Role } from '../types.js'

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Rode com o emulador: npm test (nunca contra o Firestore real).')
export const PROJECT_ID = process.env.GCLOUD_PROJECT || 'demo-gl12'
assert.ok(PROJECT_ID.startsWith('demo-'), 'Testes só rodam em projeto demo-* do emulador.')
if (getApps().length === 0) initializeApp({ projectId: PROJECT_ID })
export const db = getFirestore()

// Servidores abertos neste arquivo de teste: fechados no fim (o `after` precisa ser registrado no nível do arquivo).
const openServers: Array<{ close: () => void }> = []
after(() => { for (const s of openServers) s.close() })

/** Apaga TODO o banco do emulador (os arquivos de teste rodam um de cada vez: --test-concurrency=1). */
export async function wipeEmulator() {
  const r = await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${PROJECT_ID}/databases/(default)/documents`, { method: 'DELETE' })
  assert.equal(r.status, 200, 'não consegui limpar o emulador')
}

export async function seedUser(uid: string, companyRoles: Record<string, Role>, extra: Record<string, unknown> = {}) {
  await db.collection('users').doc(uid).set({ companyRoles, companyIds: Object.keys(companyRoles).sort(), email: `${uid}@teste.invalid`, displayName: `${uid} Teste`, ...extra })
}

/** Token de TESTE (não é JWT): "test:" + JSON. Só é aceito pelo verificador falso do app de teste. */
export const tokenFor = (uid: string, extra: Partial<VerifiedToken> = {}) =>
  'test:' + Buffer.from(JSON.stringify({ uid, email: `${uid}@teste.invalid`, email_verified: true, auth_time: Math.floor(Date.now() / 1000), ...extra })).toString('base64url')

/** Relógio controlável (próxima melhor ação, tarefas de hoje, expiração de convite). */
export function testClock(start = '2026-12-10T15:00:00.000Z') {
  let t = new Date(start).getTime()
  return { now: () => new Date(t), set: (iso: string) => { t = new Date(iso).getTime() }, advanceDays: (d: number) => { t += d * 86_400_000 } }
}

/**
 * Sobe o router do CRM com a autenticação REAL (createRequireAuth: carrega users/{uid} do banco e resolve
 * papéis por empresa), trocando só a verificação de assinatura do token por um decodificador de teste.
 * O teste com token real do emulador de Auth fica em apps/api/src/app.test.ts.
 */
export async function startTestServer(opts: Partial<CrmRouterOptions> & Pick<CrmRouterOptions, 'edition'>) {
  const app = express()
  const authenticate = createRequireAuth({
    db,
    emailVerificationExemptUids: opts.emailVerificationExemptUids,
    verifyIdToken: async (t) => {
      if (!t.startsWith('test:')) throw new Error('token inválido')
      return JSON.parse(Buffer.from(t.slice(5), 'base64url').toString('utf8')) as VerifiedToken
    },
  })
  app.use('/api/crm', createCrmRouter({ db, authenticate, rateLimit: false, ...opts }))
  const server = app.listen(0)
  await new Promise<void>((r) => server.once('listening', () => r()))
  openServers.push(server)
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/crm`
  async function call(token: string | null, method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
    const r = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    })
    const text = await r.text()
    let parsed: unknown = null
    try { parsed = text ? JSON.parse(text) : null } catch { parsed = text }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { status: r.status, body: parsed as any, headers: r.headers }
  }
  /** Atalho: chamada como o usuário `uid` (token de teste). */
  const as = (uid: string, companyId?: string) => (method: string, path: string, body?: unknown) => call(tokenFor(uid), method, path, body, companyId ? { 'x-company-id': companyId } : {})
  return { base, call, as }
}

/** Todos os documentos da auditoria de uma empresa, em texto (para procurar vazamento de dado pessoal). */
export async function auditText(companyId: string) {
  return JSON.stringify((await db.collection('crm_audit').where('companyId', '==', companyId).get()).docs.map((d) => d.data()))
}

/* ======================= checagem de índices compostos ======================= */

type Field = { path: string; kind: 'eq' | 'contains'; }
type Order = { path: string; dir: 'ASCENDING' | 'DESCENDING' }
type Need = { collection: string; eq: Field[]; sort: Order[]; text: string }
type IndexDef = { collectionGroup: string; fields: Array<{ fieldPath: string; order?: string; arrayConfig?: string }> }

type ProtoFilter = { fieldFilter?: { field: { fieldPath: string }; op: string }; compositeFilter?: { op: string; filters: ProtoFilter[] }; unaryFilter?: { field: { fieldPath: string } } }
type StructuredQuery = { from?: Array<{ collectionId?: string }>; where?: ProtoFilter; orderBy?: Array<{ field: { fieldPath: string }; direction?: string }> }

const flatten = (f: ProtoFilter | undefined): ProtoFilter[] => (!f ? [] : f.compositeFilter ? f.compositeFilter.filters.flatMap(flatten) : [f])

/** O que uma consulta exige de índice, pelas regras do Firestore (igualdades + ordem/desigualdade + campo somado). */
export function requiredIndex(sq: StructuredQuery, sums: string[] = []): Need | null {
  const collection = sq.from?.[0]?.collectionId ?? ''
  const eq: Field[] = []
  const ineq: string[] = []
  for (const f of flatten(sq.where)) {
    if (!f.fieldFilter) continue
    const { op, field } = f.fieldFilter
    if (op === 'EQUAL' || op === 'IN') eq.push({ path: field.fieldPath, kind: 'eq' })
    else if (op === 'ARRAY_CONTAINS' || op === 'ARRAY_CONTAINS_ANY') eq.push({ path: field.fieldPath, kind: 'contains' })
    else ineq.push(field.fieldPath)
  }
  let sort: Order[] = (sq.orderBy ?? []).map((o) => ({ path: o.field.fieldPath, dir: (o.direction ?? 'ASCENDING') as Order['dir'] }))
  for (const f of [...new Set(ineq)]) if (!sort.some((s) => s.path === f)) sort = [{ path: f, dir: 'ASCENDING' }, ...sort]
  for (const s of sums) if (!sort.some((o) => o.path === s)) sort.push({ path: s, dir: 'ASCENDING' })
  // __name__ no fim, na mesma direção do último campo, já vem implícito em todo índice
  const last = sort[sort.length - 1]
  if (last?.path === '__name__' && (sort.length === 1 ? last.dir === 'ASCENDING' : last.dir === sort[sort.length - 2].dir)) sort = sort.slice(0, -1)
  const eqPaths = new Set(eq.map((e) => e.path))
  sort = sort.filter((s) => !eqPaths.has(s.path))
  if (sort.length === 0) return null // só igualdades: índices automáticos de campo único (merge)
  if (eq.length === 0 && sort.length === 1) return null // um campo só: índice automático
  const text = `${collection}: [${eq.map((e) => e.path + (e.kind === 'contains' ? '(contains)' : '')).join(', ')}] + [${sort.map((s) => `${s.path} ${s.dir}`).join(', ')}]`
  return { collection, eq, sort, text }
}

export function coveredBy(need: Need, indexes: IndexDef[]): 'exact' | 'merge' | null {
  const parsed = indexes
    .filter((i) => i.collectionGroup === need.collection)
    .map((i) => {
      const fields = i.fields
      const suffix = fields.slice(fields.length - need.sort.length)
      const prefix = fields.slice(0, fields.length - need.sort.length)
      const suffixOk = suffix.length === need.sort.length && suffix.every((f, k) => f.fieldPath === need.sort[k].path && f.order === need.sort[k].dir)
      return { prefix, suffixOk }
    })
    .filter((p) => p.suffixOk)
  const matches = (f: IndexDef['fields'][number], e: Field) => f.fieldPath === e.path && (e.kind === 'contains' ? f.arrayConfig === 'CONTAINS' : !!f.order)
  const usable = parsed.filter((p) => p.prefix.every((f) => need.eq.some((e) => matches(f, e))))
  if (usable.some((p) => p.prefix.length === need.eq.length)) return 'exact'
  const covered = new Set(usable.flatMap((p) => p.prefix.map((f) => f.fieldPath)))
  return need.eq.every((e) => covered.has(e.path)) && usable.length > 1 ? 'merge' : null
}

const INDEX_FILE = new URL('../../firebase/firestore.indexes.json', import.meta.url)

/**
 * Registra TODAS as consultas feitas pelo arquivo de teste e, no fim, confere que cada uma que precisa de
 * índice composto está coberta por firestore.indexes.json (o emulador não exige índice; produção exige).
 */
export function installIndexGuard() {
  const seen = new Map<string, Need>()
  type Proto = { structuredQuery?: StructuredQuery; structuredAggregationQuery?: { structuredQuery: StructuredQuery; aggregations: Array<{ sum?: { field: { fieldPath: string } } }> } }
  // protótipos a partir de instâncias (as classes não são exportadas de forma estável no ESM)
  const qp = Object.getPrototypeOf(Object.getPrototypeOf(db.collection('x'))) as { toProto: (...a: unknown[]) => Proto }
  const ap = Object.getPrototypeOf(db.collection('x').count()) as { toProto: (...a: unknown[]) => Proto }
  assert.equal(typeof qp.toProto, 'function', 'Query.toProto não encontrado (versão do SDK mudou?)')
  assert.equal(typeof ap.toProto, 'function', 'AggregateQuery.toProto não encontrado (versão do SDK mudou?)')
  const origQ = qp.toProto
  const origA = ap.toProto
  const note = (need: Need | null) => { if (need) seen.set(need.text, need) }
  qp.toProto = function (this: unknown, ...a: unknown[]) {
    const p = origQ.apply(this, a)
    if (p.structuredQuery) note(requiredIndex(p.structuredQuery))
    return p
  }
  ap.toProto = function (this: unknown, ...a: unknown[]) {
    const p = origA.apply(this, a)
    const s = p.structuredAggregationQuery
    if (s) note(requiredIndex(s.structuredQuery, s.aggregations.flatMap((x) => (x.sum ? [x.sum.field.fieldPath] : []))))
    return p
  }
  after(() => {
    const indexes = (JSON.parse(readFileSync(INDEX_FILE, 'utf8')) as { indexes: IndexDef[] }).indexes
    // Só vale índice EXATO: a junção automática de índices ("merge") não é garantida em produção para igualdade +
    // ordem, então não conta (decisão da revisão de 17/12).
    const missing = [...seen.values()].filter((n) => coveredBy(n, indexes) !== 'exact').map((n) => `${n.text}${coveredBy(n, indexes) === 'merge' ? '  (só por junção)' : ''}`)
    assert.deepEqual(missing, [], `Consultas sem índice composto em firestore.indexes.json:\n${missing.join('\n')}`)
  })
}
