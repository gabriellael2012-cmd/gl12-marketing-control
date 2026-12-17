// Protocolos de segurança do servidor (v1.3): e-mail verificado obrigatório, login recente para ações sensíveis,
// sair de todos os dispositivos, limite nas rotas sensíveis, App Check opcional e logs sem dados pessoais.
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { before, test } from 'node:test'
import express from 'express'
import { appCheckGuard } from './http.js'
import { describeError, redactPII } from './log.js'
import { db, installIndexGuard, seedUser, startTestServer, tokenFor, wipeEmulator } from './test/helpers.js'

installIndexGuard()
type Server = Awaited<ReturnType<typeof startTestServer>>
let uni: Server
const revoked: string[] = []
const old = () => Math.floor(Date.now() / 1000) - 11 * 60 // login há 11 minutos (limite: 10)
const H = { 'x-company-id': 's-a' }

before(async () => {
  await wipeEmulator()
  await db.collection('crm_companies').doc('s-a').set({ companyId: 's-a', name: 'Empresa S Teste', createdAt: '2026-12-01T00:00:00.000Z' })
  await seedUser('adm', { 's-a': 'admin' })
  await seedUser('adm2', { 's-a': 'admin' })
  await seedUser('ges', { 's-a': 'gestor' })
  await seedUser('at1', { 's-a': 'atendente' })
  await seedUser('plat', {})
  uni = await startTestServer({ edition: 'universal', platformAdminUids: ['plat'], emailVerificationExemptUids: ['dono-isento'], revokeSessions: async (uid) => { revoked.push(uid) } })
})

test('e-mail não verificado: TODA rota recusa com code email_not_verified (inclusive /session); uid isento passa', async () => {
  for (const [m, p] of [['GET', '/session'], ['GET', '/contacts'], ['GET', '/invites/codigoQueNaoExiste12345678'], ['POST', '/invites/codigoQueNaoExiste12345678/accept']]) {
    const r = await uni.call(tokenFor('adm', { email_verified: false }), m, p, m === 'POST' ? {} : undefined, H)
    assert.equal(r.status, 403, `${m} ${p}`)
    assert.equal(r.body.code, 'email_not_verified')
  }
  assert.equal((await uni.call(tokenFor('dono-isento', { email_verified: false }), 'GET', '/session')).status, 200)
  assert.equal((await uni.call(tokenFor('adm'), 'GET', '/session')).status, 200)
})

test('login recente (auth_time ≤ 10 min) obrigatório nas ações sensíveis, checado no servidor', async () => {
  const contact = (await uni.as('adm', 's-a')('POST', '/contacts', { name: 'Seguranca Teste', channel: 'site', consent: { given: true, text: 'teste' } })).body
  const stale = (uid: string) => (m: string, p: string, b?: unknown) => uni.call(tokenFor(uid, { auth_time: old() }), m, p, b, H)
  const noAuthTime = (m: string, p: string, b?: unknown) => uni.call('test:' + Buffer.from(JSON.stringify({ uid: 'adm', email: 'adm@teste.invalid', email_verified: true })).toString('base64url'), m, p, b, H)
  const sensitive: Array<[string, string, unknown?]> = [
    ['GET', `/contacts/${contact.id}/export`],
    ['DELETE', `/contacts/${contact.id}`],
    ['PATCH', '/members/ges', { role: 'atendente' }],
    ['DELETE', '/members/at1'],
    ['PATCH', '/settings', { branding: { primaryColor: '#123456' } }],
    ['POST', '/members/invite', { email: 'convite.reauth@teste.invalid', role: 'atendente' }],
  ]
  for (const [m, p, b] of sensitive) {
    for (const call of [stale('adm'), noAuthTime]) {
      const r = await call(m, p, b)
      assert.equal(r.status, 403, `${m} ${p}`)
      assert.equal(r.body.code, 'reauth_required', `${m} ${p}`)
    }
  }
  // nada mudou
  assert.equal((await uni.as('adm', 's-a')('GET', `/contacts/${contact.id}`)).status, 200)
  assert.equal((await uni.as('adm', 's-a')('GET', '/members')).body.items.find((x: { uid: string }) => x.uid === 'ges').role, 'gestor')
  // criar empresa (admin da plataforma)
  const company = { name: 'Empresa Reauth Teste', firstAdminEmail: 'x@teste.invalid', pipelineTemplate: 'vazio' }
  assert.equal((await uni.call(tokenFor('plat', { auth_time: old() }), 'POST', '/platform/companies', company)).body.code, 'reauth_required')
  assert.equal((await uni.as('plat')('POST', '/platform/companies', company)).status, 201)
  // quem não tem permissão recebe 403 de permissão (sem pedir senha à toa)
  const semPermissao = await uni.call(tokenFor('at1', { auth_time: old() }), 'DELETE', `/contacts/${contact.id}`, undefined, H)
  assert.equal(semPermissao.status, 403)
  assert.equal(semPermissao.body.code, undefined)
  const conviteSemPermissao = await uni.call(tokenFor('ges', { auth_time: old() }), 'POST', '/members/invite', { email: 'convite.ges@teste.invalid', role: 'atendente' }, H)
  assert.equal(conviteSemPermissao.status, 403)
  assert.equal(conviteSemPermissao.body.code, undefined)
  assert.equal((await uni.as('adm', 's-a')('GET', '/invites')).body.items.length, 0, 'nenhum convite gerado com login antigo')
  // ação comum com login antigo continua funcionando (não é sensível)
  assert.equal((await stale('adm')('PATCH', '/settings', { tags: ['vip'] })).status, 200)
  assert.equal((await stale('adm')('GET', '/contacts')).status, 200)
  // com login recente as sensíveis passam
  assert.equal((await uni.as('adm', 's-a')('GET', `/contacts/${contact.id}/export`)).status, 200)
  assert.equal((await uni.as('adm', 's-a')('PATCH', '/settings', { branding: { primaryColor: '#123456' } })).status, 200)
  assert.equal((await uni.as('adm', 's-a')('DELETE', `/contacts/${contact.id}`)).status, 204)
  assert.equal((await uni.as('adm', 's-a')('POST', '/members/invite', { email: 'convite.reauth@teste.invalid', role: 'atendente' })).status, 201)
})

test('sair de todos os dispositivos: exige login recente, revoga as sessões do próprio usuário e fica na auditoria', async () => {
  const auditoria = async () => (await db.collection('crm_audit').where('companyId', '==', 's-a').get()).docs.map((d) => d.data()).filter((a) => a.collection === 'crm_sessions')
  for (const token of [tokenFor('ges', { auth_time: old() }), 'test:' + Buffer.from(JSON.stringify({ uid: 'ges', email: 'ges@teste.invalid', email_verified: true })).toString('base64url')]) {
    const r = await uni.call(token, 'POST', '/session/revoke')
    assert.equal(r.status, 403)
    assert.equal(r.body.code, 'reauth_required')
  }
  assert.deepEqual(revoked, [], 'nada revogado sem login recente')
  assert.equal((await auditoria()).length, 0)
  const r = await uni.as('ges')('POST', '/session/revoke')
  assert.equal(r.status, 204)
  assert.deepEqual(revoked, ['ges'])
  const log = await auditoria()
  assert.equal(log.length, 1)
  assert.equal(log[0].actorUid, 'ges')
  assert.equal(log[0].docId, 'ges')
  assert.equal(log[0].action, 'update')
  assert.deepEqual(log[0].after, { revokedAllDevices: true })
  const semSuporte = await startTestServer({ edition: 'universal' })
  assert.equal((await semSuporte.as('ges')('POST', '/session/revoke')).status, 501)
})

test('sair de todos os dispositivos: se a auditoria falhar, nada é revogado e a pessoa vê o erro', async () => {
  const revogados: string[] = []
  // banco de teste em que só o commit de lote falha (simula indisponibilidade ao gravar a auditoria)
  const dbFalha = new Proxy(db, {
    get(target, prop) {
      if (prop === 'batch') return () => {
        const b = target.batch()
        return new Proxy(b, { get: (t, p) => (p === 'commit' ? async () => { throw new Error('falha simulada ao gravar') } : (Reflect.get(t, p) as (...a: unknown[]) => unknown).bind?.(t) ?? Reflect.get(t, p)) })
      }
      const v = Reflect.get(target, prop)
      return typeof v === 'function' ? v.bind(target) : v
    },
  })
  const s = await startTestServer({ edition: 'universal', db: dbFalha, revokeSessions: async (uid) => { revogados.push(uid) } })
  const r = await s.as('adm2')('POST', '/session/revoke')
  assert.equal(r.status, 500)
  assert.ok(typeof r.body.error === 'string' && r.body.error.length > 0)
  assert.deepEqual(revogados, [], 'não pode revogar sem registrar na auditoria')
})

test('limite próprio nas rotas sensíveis → 429 (leituras comuns não contam)', async () => {
  const s = await startTestServer({ edition: 'universal', rateLimit: { sensitivePer15Min: 2, writesPerMinute: 1000 }, revokeSessions: async () => {} })
  const st: number[] = []
  for (let i = 0; i < 3; i++) st.push((await s.as('adm', 's-a')('GET', '/contacts/naoexiste/export')).status)
  assert.deepEqual(st, [404, 404, 429])
  assert.equal((await s.as('adm', 's-a')('GET', '/contacts')).status, 200)
})

test('App Check (opcional): sem cabeçalho ou token inválido → 401; válido passa', async () => {
  const app = express()
  app.use(appCheckGuard(async (t) => { if (t !== 'token-valido-de-teste') throw new Error('inválido') }))
  app.get('/x', (_req, res) => { res.json({ ok: true }) })
  const server = app.listen(0)
  try {
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    const sem = await fetch(`${base}/x`)
    assert.equal(sem.status, 401)
    assert.equal((await sem.json()).code, 'app_check_required')
    assert.equal((await fetch(`${base}/x`, { headers: { 'x-firebase-appcheck': 'falso' } })).status, 401)
    assert.equal((await fetch(`${base}/x`, { headers: { 'x-firebase-appcheck': 'token-valido-de-teste' } })).status, 200)
  } finally {
    server.close()
  }
})

test('logs sem dados pessoais: e-mail, telefone e token são mascarados', () => {
  assert.equal(redactPII('falhou para maria.silva@empresa.com.br tel +55 (11) 91234-5678 Bearer abc.def.ghi'), 'falhou para [e-mail] tel [número] Bearer [token]')
  const d = describeError(Object.assign(new Error('Documento de joao@teste.invalid não encontrado'), { code: 'not-found' }))
  assert.equal(d.name, 'Error')
  assert.equal(d.code, 'not-found')
  assert.equal(String(d.message).includes('joao@teste.invalid'), false)
  assert.equal(JSON.stringify(d).includes('joao@teste.invalid'), false)
})
