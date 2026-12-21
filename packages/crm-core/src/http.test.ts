// Peças HTTP compartilhadas pelos dois servidores (sem banco): CORS, cabeçalhos, limite, ambiente do Firebase.
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import express from 'express'
import { initFirebaseFromEnv, parseUidList } from './firebase-env.js'
import { DEV_ORIGINS, applyHttpHardening, parseOrigins, parseTrustProxy, rateLimiter } from './http.js'

test('CORS_ORIGINS: padrão só localhost em dev, nada em produção; "*" e origem malformada são recusados', () => {
  assert.deepEqual(parseOrigins(undefined, 'development'), DEV_ORIGINS)
  assert.ok(DEV_ORIGINS.every((o) => /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(o)))
  assert.deepEqual(parseOrigins(undefined, 'production'), [])
  assert.deepEqual(parseOrigins('https://crm.exemplo.invalid/, http://localhost:5173', 'production'), ['https://crm.exemplo.invalid', 'http://localhost:5173'])
  assert.throws(() => parseOrigins('*', 'development'))
  assert.throws(() => parseOrigins('crm.exemplo.invalid', 'development'))
  assert.throws(() => parseOrigins('https://*.exemplo.invalid', 'development'))
})

test('CORS só para origens da lista; preflight; cabeçalhos de segurança; sem x-powered-by', async () => {
  const app = express()
  applyHttpHardening(app, { corsOrigins: ['http://localhost:5173'], production: true })
  app.get('/x', (_req, res) => { res.json({ ok: true }) })
  const server = app.listen(0)
  try {
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    const ok = await fetch(`${base}/x`, { headers: { origin: 'http://localhost:5173' } })
    assert.equal(ok.headers.get('access-control-allow-origin'), 'http://localhost:5173')
    assert.equal(ok.headers.get('x-powered-by'), null)
    assert.equal(ok.headers.get('x-content-type-options'), 'nosniff')
    assert.equal(ok.headers.get('x-frame-options'), 'DENY')
    assert.ok(ok.headers.get('strict-transport-security'))
    assert.match(ok.headers.get('vary') ?? '', /Origin/)
    const evil = await fetch(`${base}/x`, { headers: { origin: 'https://site-malicioso.invalid' } })
    assert.equal(evil.headers.get('access-control-allow-origin'), null)
    const pre = await fetch(`${base}/x`, { method: 'OPTIONS', headers: { origin: 'http://localhost:5173', 'access-control-request-method': 'PATCH', 'access-control-request-headers': 'authorization,x-company-id' } })
    assert.equal(pre.status, 204)
    assert.match(pre.headers.get('access-control-allow-methods') ?? '', /PATCH/)
    assert.match(pre.headers.get('access-control-allow-headers') ?? '', /X-Company-Id/)
    const preEvil = await fetch(`${base}/x`, { method: 'OPTIONS', headers: { origin: 'https://site-malicioso.invalid', 'access-control-request-method': 'DELETE' } })
    assert.equal(preEvil.headers.get('access-control-allow-origin'), null)
  } finally {
    server.close()
  }
})

test('limite em memória: janela fixa por chave; libera depois da janela', () => {
  let t = 0
  const mw = rateLimiter({ windowMs: 1000, max: 2, key: (req) => String(req.headers.k), now: () => t })
  const run = (k: string) => {
    let status = 200
    const res = { setHeader() {}, status(s: number) { status = s; return { json() {} } } }
    let passed = false
    mw({ headers: { k } } as never, res as never, () => { passed = true })
    return passed ? 200 : status
  }
  assert.deepEqual([run('a'), run('a'), run('a'), run('b')], [200, 200, 429, 200])
  t = 1001
  assert.equal(run('a'), 200)
})

test('Firebase pelo ambiente: modo emulador exige os dois hosts e projeto demo-*; nunca usa credencial nesse modo', () => {
  const r1 = initFirebaseFromEnv({ FIRESTORE_EMULATOR_HOST: '127.0.0.1:1', GCLOUD_PROJECT: 'demo-x' })
  assert.equal(r1.ok, false)
  const r2 = initFirebaseFromEnv({ FIRESTORE_EMULATOR_HOST: '127.0.0.1:1', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:2', GCLOUD_PROJECT: 'projeto-real' })
  assert.equal(r2.ok, false)
  assert.match(!r2.ok ? r2.reason : '', /demo-/)
  const r3 = initFirebaseFromEnv({})
  assert.equal(r3.ok, false)
  // Cloud Run / Cloud Shell sem chave: só com o id do projeto real; nunca com projeto demo-* nem sem projeto
  const r4 = initFirebaseFromEnv({ K_SERVICE: 'gl12-crm-api' })
  assert.equal(r4.ok, false)
  assert.match(!r4.ok ? r4.reason : '', /FIREBASE_PROJECT_ID/)
  const r5 = initFirebaseFromEnv({ FIREBASE_USE_ADC: '1', FIREBASE_PROJECT_ID: 'demo-x' })
  assert.equal(r5.ok, false)
  const r6 = initFirebaseFromEnv({ FIREBASE_USE_ADC: '0', FIREBASE_PROJECT_ID: 'projeto-real' })
  assert.equal(r6.ok, false)
  assert.match(!r6.ok ? r6.reason : '', /FIREBASE_SERVICE_ACCOUNT/)
  assert.deepEqual(parseUidList(' a1, b_2 ,, inválido!, c-3'), ['a1', 'b_2', 'c-3'])
})

test('TRUST_PROXY: número de saltos (0 a 5); req.ip pega o endereço antes dos proxies; diagnóstico não registra IP', async () => {
  assert.equal(parseTrustProxy(undefined), 0)
  assert.equal(parseTrustProxy(''), 0)
  assert.equal(parseTrustProxy('1'), 1)
  assert.equal(parseTrustProxy(' 2 '), 2)
  for (const ruim of ['true', 'sim', '-1', '6', '1.5', '10.0.0.0/8']) assert.throws(() => parseTrustProxy(ruim), /TRUST_PROXY inválido/)
  const xff = '203.0.113.9, 198.51.100.7' // cliente, 1º proxy (endereços de documentação)
  const ipWith = async (trustProxy: number, debug?: string[]) => {
    const app = express()
    applyHttpHardening(app, { corsOrigins: [], production: false, trustProxy, trustProxyDebug: !!debug, log: (m) => debug?.push(m) })
    app.get('/ip', (req, res) => { res.json({ ip: req.ip }) })
    const server = app.listen(0)
    try {
      const r = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/ip`, { headers: { 'x-forwarded-for': xff } })
      return ((await r.json()) as { ip: string }).ip
    } finally {
      server.close()
    }
  }
  assert.match(await ipWith(0), /127\.0\.0\.1/) // sem proxy confiável: o endereço da conexão
  assert.equal(await ipWith(1), '198.51.100.7')
  assert.equal(await ipWith(2), '203.0.113.9') // Hosting → Cloud Run (2 saltos): o cliente real
  const logs: string[] = []
  await ipWith(1, logs)
  assert.equal(logs.length, 1)
  assert.match(logs[0], /X-Forwarded-For tem 2 endereço\(s\); TRUST_PROXY atual = 1/)
  assert.equal(/203\.0\.113\.9|198\.51\.100\.7/.test(logs[0]), false, 'diagnóstico não pode registrar IP')
})
