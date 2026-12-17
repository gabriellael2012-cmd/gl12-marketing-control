// Peças HTTP compartilhadas pelos dois servidores (sem banco): CORS, cabeçalhos, limite, ambiente do Firebase.
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import express from 'express'
import { initFirebaseFromEnv, parseUidList } from './firebase-env.js'
import { DEV_ORIGINS, applyHttpHardening, parseOrigins, rateLimiter } from './http.js'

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
  assert.deepEqual(parseUidList(' a1, b_2 ,, inválido!, c-3'), ['a1', 'b_2', 'c-3'])
})
