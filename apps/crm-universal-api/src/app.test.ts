// Servidor do CRM Universal (createApp) com tokens REAIS do emulador do Firebase Auth: administrador da
// plataforma cria empresa → primeiro admin aceita o convite → usa o CRM, isolado das outras empresas.
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import { initFirebaseFromEnv } from '@gl12/crm-core'
import { createApp } from './app.js'

const AUTH_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST
const FS_HOST = process.env.FIRESTORE_EMULATOR_HOST
assert.ok(AUTH_HOST && FS_HOST, 'Rode com os emuladores (firestore + auth): npm test')
const fb = initFirebaseFromEnv()
assert.ok(fb.ok && fb.mode === 'emulator', 'esperado modo emulador (projeto demo-*)')

let base = ''
let server: ReturnType<ReturnType<typeof createApp>['listen']>
after(() => { server?.close() })
const PASS = 'senha-de-teste-123'

async function newUser(email: string): Promise<{ uid: string; token: string }> {
  if (!fb.ok) throw new Error('sem firebase')
  const u = await fb.auth.createUser({ email, password: PASS, emailVerified: true })
  const r = await fetch(`http://${AUTH_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=chave-falsa-do-emulador`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password: PASS, returnSecureToken: true }),
  })
  const { idToken } = await r.json() as { idToken: string }
  return { uid: u.uid, token: idToken }
}
const api = async (token: string, method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
  const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', authorization: `Bearer ${token}`, ...headers }, body: body === undefined ? undefined : JSON.stringify(body) })
  const text = await r.text()
  return { status: r.status, headers: r.headers, body: text ? JSON.parse(text) : null }
}

let plat: { uid: string; token: string }
before(async () => {
  if (!fb.ok) return
  await fetch(`http://${FS_HOST}/emulator/v1/projects/${fb.projectId}/databases/(default)/documents`, { method: 'DELETE' })
  await fetch(`http://${AUTH_HOST}/emulator/v1/projects/${fb.projectId}/accounts`, { method: 'DELETE' })
  plat = await newUser('plataforma@teste.invalid')
  server = createApp(fb, { NODE_ENV: 'test', PLATFORM_ADMIN_UIDS: plat.uid, CORS_ORIGINS: 'http://localhost:5174' }).listen(0)
  await new Promise<void>((r) => server.once('listening', () => r()))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

test('/health; CORS pela lista do ambiente', async () => {
  const r = await fetch(`${base}/health`, { headers: { origin: 'http://localhost:5174' } })
  assert.equal(r.status, 200)
  assert.equal(r.headers.get('access-control-allow-origin'), 'http://localhost:5174')
  assert.equal((await fetch(`${base}/health`, { headers: { origin: 'http://localhost:5173' } })).headers.get('access-control-allow-origin'), null)
})

test('fluxo universal com tokens reais: criar empresa → aceitar convite → usar; duas empresas isoladas', async () => {
  const s = await api(plat.token, 'GET', '/api/crm/session')
  assert.equal(s.body.edition, 'universal')
  assert.equal(s.body.isPlatformAdmin, true)
  assert.deepEqual(s.body.companies, [])
  const a = await api(plat.token, 'POST', '/api/crm/platform/companies', { name: 'Clínica Teste', firstAdminEmail: 'dona.clinica@teste.invalid', pipelineTemplate: 'servicos' })
  const b = await api(plat.token, 'POST', '/api/crm/platform/companies', { name: 'Oficina Teste', firstAdminEmail: 'dono.oficina@teste.invalid', pipelineTemplate: 'vazio' })
  assert.equal(a.status, 201); assert.equal(b.status, 201)
  const donaA = await newUser('dona.clinica@teste.invalid')
  const donoB = await newUser('dono.oficina@teste.invalid')
  assert.equal((await api(donoB.token, 'POST', `/api/crm/invites/${a.body.invite.code}/accept`)).status, 403) // convite de outro e-mail
  assert.deepEqual((await api(donaA.token, 'POST', `/api/crm/invites/${a.body.invite.code}/accept`)).body, { companyId: a.body.companyId, role: 'admin' })
  assert.equal((await api(donoB.token, 'POST', `/api/crm/invites/${b.body.invite.code}/accept`)).status, 200)
  // marca editável na universal
  const st = await api(donaA.token, 'PATCH', '/api/crm/settings', { branding: { displayName: 'Clínica Teste', primaryColor: '#7C3AED' } })
  assert.equal(st.body.branding.primaryColor, '#7C3AED')
  const c = await api(donaA.token, 'POST', '/api/crm/contacts', { name: 'Paciente Teste', channel: 'whatsapp', consent: { given: true, text: 'Teste' } })
  assert.equal(c.status, 201)
  assert.equal(c.body.companyId, a.body.companyId)
  assert.equal((await api(donoB.token, 'GET', `/api/crm/contacts/${c.body.id}`)).status, 404)
  assert.equal((await api(donoB.token, 'GET', '/api/crm/contacts')).body.items.length, 0)
  assert.equal((await api(donoB.token, 'GET', '/api/crm/dashboard')).body.contacts.total, 0)
  assert.equal((await api(donoB.token, 'GET', '/api/crm/contacts', undefined, { 'x-company-id': a.body.companyId })).status, 403)
  // dono comum não cria empresa
  assert.equal((await api(donaA.token, 'POST', '/api/crm/platform/companies', { name: 'X Teste', firstAdminEmail: 'x@teste.invalid', pipelineTemplate: 'vazio' })).status, 403)
})
