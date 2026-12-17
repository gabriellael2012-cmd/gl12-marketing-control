// Servidor do CRM Privado montado de verdade (createApp) com o token REAL do emulador do Firebase Auth passando
// pelo requireAuth (verifyIdToken com checagem de revogação) — sem o atalho de token de teste.
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import { initFirebaseFromEnv, seedPrivateCompanies } from '@gl12/crm-core'
import { createApp } from './app.js'

const AUTH_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST
const FS_HOST = process.env.FIRESTORE_EMULATOR_HOST
assert.ok(AUTH_HOST && FS_HOST, 'Rode com os emuladores (firestore + auth): npm test')
const fb = initFirebaseFromEnv()
assert.ok(fb.ok && fb.mode === 'emulator', 'esperado modo emulador (projeto demo-*)')
const PROJECT = fb.projectId!

let base = ''
let server: ReturnType<ReturnType<typeof createApp>['listen']>
after(() => { server?.close() })

/** Login no emulador do Auth (REST local, chave falsa aceita só pelo emulador) → ID token assinado pelo emulador. */
async function signIn(email: string, password: string): Promise<string> {
  const r = await fetch(`http://${AUTH_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=chave-falsa-do-emulador`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }),
  })
  const body = await r.json() as { idToken?: string }
  assert.ok(body.idToken, 'login no emulador falhou')
  return body.idToken
}
const api = async (token: string | null, method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
  const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) })
  const text = await r.text()
  return { status: r.status, headers: r.headers, body: text ? JSON.parse(text) : null }
}

let donoToken = ''
before(async () => {
  if (!fb.ok) return
  await fetch(`http://${FS_HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' })
  await fetch(`http://${AUTH_HOST}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' })
  await seedPrivateCompanies(fb.db)
  const dono = await fb.auth.createUser({ email: 'dono@teste.invalid', password: 'senha-de-teste-123', emailVerified: true, displayName: 'Dono Teste' })
  await fb.db.collection('users').doc(dono.uid).set({ email: 'dono@teste.invalid', companyRoles: { 'gl12-studios': 'admin', surgilar: 'gestor' }, companyIds: ['gl12-studios', 'surgilar'] })
  donoToken = await signIn('dono@teste.invalid', 'senha-de-teste-123')
  await fb.auth.createUser({ uid: 'dono-isento', email: 'isento@teste.invalid', password: 'senha-de-teste-123', emailVerified: false })
  server = createApp(fb, { NODE_ENV: 'test', EMAIL_VERIFICATION_EXEMPT_UIDS: 'dono-isento' }).listen(0)
  await new Promise<void>((r) => server.once('listening', () => r()))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

test('/health e cabeçalhos de segurança; CORS só para localhost em dev', async () => {
  const r = await api(null, 'GET', '/health', undefined, { origin: 'http://localhost:5173' })
  assert.equal(r.status, 200)
  assert.deepEqual(r.body, { status: 'ok' })
  assert.equal(r.headers.get('access-control-allow-origin'), 'http://localhost:5173')
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(r.headers.get('x-powered-by'), null)
  assert.equal((await api(null, 'GET', '/health', undefined, { origin: 'https://outro-site.invalid' })).headers.get('access-control-allow-origin'), null)
})

test('token REAL do emulador passa pelo requireAuth; papel resolvido POR EMPRESA', async () => {
  const s = await api(donoToken, 'GET', '/api/crm/session')
  assert.equal(s.status, 200)
  assert.equal(s.body.edition, 'privado')
  assert.equal(s.body.user.email, 'dono@teste.invalid')
  assert.deepEqual(s.body.companies.map((c: { id: string; role: string }) => [c.id, c.role]), [['gl12-studios', 'admin'], ['surgilar', 'gestor']])
  assert.equal(s.body.companies[0].branding.primaryColor, '#2F6BFF')
  // duas empresas: precisa dizer qual
  assert.equal((await api(donoToken, 'GET', '/api/crm/contacts')).status, 400)
  assert.equal((await api(donoToken, 'GET', '/api/crm/audit', undefined, { 'x-company-id': 'gl12-studios' })).status, 200) // admin aqui
  assert.equal((await api(donoToken, 'GET', '/api/crm/audit', undefined, { 'x-company-id': 'surgilar' })).status, 403) // gestor ali
  assert.equal((await api(donoToken, 'GET', '/api/crm/contacts', undefined, { 'x-company-id': 'gl12-consulting' })).status, 403) // não é dele
  const c = await api(donoToken, 'POST', '/api/crm/contacts', { name: 'Maria Teste', channel: 'instagram', consent: { given: true, text: 'Teste ponta a ponta' } }, { 'x-company-id': 'surgilar' })
  assert.equal(c.status, 201)
  assert.equal(c.body.companyId, 'surgilar')
  assert.equal((await api(donoToken, 'GET', '/api/me')).body.user.companyRoles.surgilar, 'gestor')
})

test('token adulterado, ausente ou de usuário desativado → 401', async () => {
  assert.equal((await api(null, 'GET', '/api/crm/session')).status, 401)
  const [h, p] = donoToken.split('.')
  const forged = `${h}.${Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(p, 'base64url').toString()), user_id: 'outro', sub: 'outro' })).toString('base64url')}.x`
  assert.equal((await api(forged, 'GET', '/api/crm/session')).status, 401)
  if (!fb.ok) return
  const u = await fb.auth.createUser({ email: 'saiu@teste.invalid', password: 'senha-de-teste-123', emailVerified: true })
  const t = await signIn('saiu@teste.invalid', 'senha-de-teste-123')
  assert.equal((await api(t, 'GET', '/api/crm/session')).status, 200)
  await fb.auth.updateUser(u.uid, { disabled: true })
  assert.equal((await api(t, 'GET', '/api/crm/session')).status, 401)
})

test('convite ponta a ponta com token real: usuário novo entra na empresa só com o e-mail convidado', async () => {
  if (!fb.ok) return
  const inv = await api(donoToken, 'POST', '/api/crm/members/invite', { email: 'atendente@teste.invalid', role: 'atendente' }, { 'x-company-id': 'gl12-studios' })
  assert.equal(inv.status, 201)
  await fb.auth.createUser({ email: 'atendente@teste.invalid', password: 'senha-de-teste-123', emailVerified: true })
  await fb.auth.createUser({ email: 'penetra@teste.invalid', password: 'senha-de-teste-123', emailVerified: true })
  const penetra = await signIn('penetra@teste.invalid', 'senha-de-teste-123')
  assert.equal((await api(penetra, 'POST', `/api/crm/invites/${inv.body.code}/accept`)).status, 403)
  const t = await signIn('atendente@teste.invalid', 'senha-de-teste-123')
  assert.deepEqual((await api(t, 'GET', '/api/crm/session')).body.companies, [])
  const ok = await api(t, 'POST', `/api/crm/invites/${inv.body.code}/accept`)
  assert.deepEqual(ok.body, { companyId: 'gl12-studios', role: 'atendente' })
  assert.equal((await api(t, 'GET', '/api/crm/contacts')).status, 200) // agora tem uma empresa
  assert.equal((await api(t, 'GET', '/api/crm/contacts', undefined, { 'x-company-id': 'surgilar' })).status, 403)
})

test('e-mail verificado ao aceitar convite (também no emulador): só o uid isento (dono) dispensa', async () => {
  if (!fb.ok) return
  const h = { 'x-company-id': 'gl12-studios' }
  const invA = await api(donoToken, 'POST', '/api/crm/members/invite', { email: 'nao.verificado@teste.invalid', role: 'gestor' }, h)
  const invB = await api(donoToken, 'POST', '/api/crm/members/invite', { email: 'isento@teste.invalid', role: 'admin' }, h)
  await fb.auth.createUser({ email: 'nao.verificado@teste.invalid', password: 'senha-de-teste-123', emailVerified: false })
  const recusado = await api(await signIn('nao.verificado@teste.invalid', 'senha-de-teste-123'), 'POST', `/api/crm/invites/${invA.body.code}/accept`)
  assert.equal(recusado.status, 403)
  assert.match(recusado.body.error, /Confirme o seu e-mail/)
  const isento = await api(await signIn('isento@teste.invalid', 'senha-de-teste-123'), 'POST', `/api/crm/invites/${invB.body.code}/accept`)
  assert.deepEqual(isento.body, { companyId: 'gl12-studios', role: 'admin' })
})

test('limites: corpo grande demais → 413; JSON inválido → 400; rota desconhecida → 404 em JSON', async () => {
  const big = { name: 'x'.repeat(200 * 1024), channel: 'site', consent: { given: true, text: 't' } }
  assert.equal((await api(donoToken, 'POST', '/api/crm/contacts', big, { 'x-company-id': 'surgilar' })).status, 413)
  assert.equal((await api(donoToken, 'POST', '/api/crm/contacts', '{ruim', { 'x-company-id': 'surgilar' })).status, 400)
  const nf = await api(donoToken, 'GET', '/api/crm/nada')
  assert.equal(nf.status, 404)
  assert.equal(nf.body.error, 'Rota não encontrada.')
})

test('sem Firebase configurado: /api responde 503 e /health continua ok', async () => {
  const app = createApp({ ok: false, reason: 'teste' }, { NODE_ENV: 'test' })
  const s = app.listen(0)
  try {
    const b = `http://127.0.0.1:${(s.address() as AddressInfo).port}`
    assert.equal((await fetch(`${b}/health`)).status, 200)
    assert.equal((await fetch(`${b}/api/crm/session`)).status, 503)
  } finally {
    s.close()
  }
})
