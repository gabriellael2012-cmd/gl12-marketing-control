// Contrato v1.2 (finalização): prévia de convite, lista de empresas da plataforma, apagar valor do negócio e
// situação explícita das linhas da importação. Pela API HTTP no emulador.
import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { seedPrivateCompanies } from './platform.js'
import { maskEmail } from './team.js'
import { db, installIndexGuard, seedUser, startTestServer, testClock, tokenFor, wipeEmulator } from './test/helpers.js'

installIndexGuard()
type Server = Awaited<ReturnType<typeof startTestServer>>
const clock = testClock('2026-12-17T12:00:00.000Z')
let uni: Server, priv: Server

before(async () => {
  await wipeEmulator()
  await db.collection('crm_companies').doc('v-a').set({ companyId: 'v-a', name: 'Empresa V Teste', createdAt: '2026-12-01T00:00:00.000Z' })
  await db.collection('crm_settings').doc('v-a').set({ companyId: 'v-a', branding: { displayName: 'Marca V Teste', primaryColor: '#0F766E' } })
  await seedUser('adm', { 'v-a': 'admin' })
  await seedUser('ges', { 'v-a': 'gestor' })
  await seedUser('at1', { 'v-a': 'atendente' })
  await seedUser('plat', {})
  uni = await startTestServer({ edition: 'universal', now: clock.now, platformAdminUids: ['plat'], emailVerificationExemptUids: ['isento'] })
  priv = await startTestServer({ edition: 'privado', now: clock.now })
})

test('maskEmail: nunca devolve o e-mail completo', () => {
  assert.equal(maskEmail('maria.silva@empresa.com.br'), 'm•••@empresa.com.br')
  assert.equal(maskEmail('a@b.co'), 'a•••@b.co')
  assert.equal(maskEmail('sem-arroba'), '•••')
})

test('GET /invites/:code: prévia com nome e cor da empresa, papel, validade e e-mail mascarado; sem empresa; sem vazar código', async () => {
  const inv = (await uni.as('adm')('POST', '/members/invite', { email: 'convidada@teste.invalid', role: 'gestor' })).body
  const as = (uid: string, extra = {}) => (path: string) => uni.call(tokenFor(uid, extra), 'GET', path)
  const convidada = as('convidada', { email: 'convidada@teste.invalid' })
  const r = await convidada(`/invites/${inv.code}`)
  assert.equal(r.status, 200)
  assert.deepEqual(r.body, {
    companyId: 'v-a',
    companyName: 'Empresa V Teste',
    branding: { displayName: 'Marca V Teste', primaryColor: '#0F766E' },
    role: 'gestor',
    expiresAt: inv.expiresAt,
    emailHint: 'c•••@teste.invalid',
    status: 'pending',
  })
  const texto = JSON.stringify(r.body)
  assert.equal(texto.includes('convidada@teste.invalid'), false)
  assert.equal(texto.includes(inv.code), false)
  // o que impede o usuário logado de aceitar
  assert.equal((await as('intrusa')(`/invites/${inv.code}`)).body.blocker, 'other_email')
  // e-mail não verificado: desde a v1.3 o servidor recusa antes, em toda rota (code email_not_verified)
  assert.equal((await as('convidada', { email: 'convidada@teste.invalid', email_verified: false })(`/invites/${inv.code}`)).body.code, 'email_not_verified')
  const invGes = (await uni.as('adm')('POST', '/members/invite', { email: 'isento@teste.invalid', role: 'atendente' })).body
  assert.equal((await as('isento', { email: 'isento@teste.invalid', email_verified: false })(`/invites/${invGes.code}`)).body.blocker, undefined) // uid isento
  // já membro: convite criado antes de a pessoa entrar por outro caminho
  await db.collection('crm_invites').doc('conv-membro').set({ companyId: 'v-a', email: 'ges@teste.invalid', role: 'atendente', code: 'codigoDeQuemJaEhMembro123', expiresAt: '2026-12-24T12:00:00.000Z', revoked: false, createdAt: '2026-12-17T12:00:00.000Z', updatedAt: '2026-12-17T12:00:00.000Z', createdBy: 'adm' })
  assert.equal((await uni.as('ges')('GET', '/invites/codigoDeQuemJaEhMembro123')).body.blocker, 'already_member')
  // não existe / formato inválido → 404 (igual ao aceite); não exige empresa
  assert.equal((await convidada('/invites/codigoQueNaoExiste12345678')).status, 404)
  assert.equal((await convidada('/invites/curto')).status, 404)
  assert.equal((await uni.call(null, 'GET', `/invites/${inv.code}`)).status, 401)
  // prévia não altera nada
  assert.equal((await db.collection('crm_invites').doc(inv.id).get()).data()!.acceptedAt, undefined)
  // situação: aceito, revogado, expirado
  assert.equal((await uni.call(tokenFor('convidada', { email: 'convidada@teste.invalid' }), 'POST', `/invites/${inv.code}/accept`)).status, 200)
  const aceito = (await convidada(`/invites/${inv.code}`)).body
  assert.equal(aceito.status, 'accepted')
  assert.equal(aceito.blocker, undefined)
  const rev = (await uni.as('adm')('POST', '/members/invite', { email: 'revogada@teste.invalid', role: 'atendente' })).body
  await uni.as('adm')('DELETE', `/invites/${rev.id}`)
  assert.equal((await convidada(`/invites/${rev.code}`)).body.status, 'revoked')
  const tarde = (await uni.as('adm')('POST', '/members/invite', { email: 'tarde@teste.invalid', role: 'atendente' })).body
  clock.advanceDays(8)
  assert.equal((await convidada(`/invites/${tarde.code}`)).body.status, 'expired')
  clock.set('2026-12-17T12:00:00.000Z')
  // GET /invites (lista do admin) continua só para admin
  assert.equal((await uni.as('ges')('GET', '/invites')).status, 403)
})

test('GET /invites/:code na privada: marca fixa da empresa; empresa fora da lista fixa → 404', async () => {
  await seedPrivateCompanies(db, { now: clock.now() })
  await seedUser('dono', { surgilar: 'admin' })
  const inv = (await priv.as('dono', 'surgilar')('POST', '/members/invite', { email: 'vendas@teste.invalid', role: 'atendente' })).body
  const r = await priv.call(tokenFor('vendas', { email: 'vendas@teste.invalid' }), 'GET', `/invites/${inv.code}`)
  assert.equal(r.status, 200)
  assert.equal(r.body.companyName, 'SurgiLar')
  assert.deepEqual(r.body.branding, { displayName: 'SurgiLar', primaryColor: '#B8892D' })
  await db.collection('crm_invites').doc('intrusa').set({ companyId: 'intrusa', email: 'x@teste.invalid', role: 'admin', code: 'codigoDeEmpresaIntrusa1234', expiresAt: '2026-12-24T12:00:00.000Z' })
  assert.equal((await priv.as('dono')('GET', '/invites/codigoDeEmpresaIntrusa1234')).status, 404)
})

test('limite de tentativas na prévia do convite → 429', async () => {
  const limited = await startTestServer({ edition: 'universal', rateLimit: { invitesAcceptPer15Min: 1, writesPerMinute: 1000 } })
  const st: number[] = []
  for (let i = 0; i < 7; i++) st.push((await limited.call(tokenFor('robo'), 'GET', '/invites/codigoQueNaoExiste12345678')).status)
  assert.deepEqual(st, [404, 404, 404, 404, 404, 404, 429])
})

test('GET /platform/companies: só admin da plataforma; mais recentes primeiro; membros e convites pendentes; 404 na privada', async () => {
  const plat = uni.as('plat')
  assert.equal((await uni.as('adm')('GET', '/platform/companies')).status, 403)
  assert.equal((await priv.as('dono')('GET', '/platform/companies')).status, 404)
  clock.set('2026-12-17T13:00:00.000Z')
  const c1 = (await plat('POST', '/platform/companies', { name: 'Padaria Teste', firstAdminEmail: 'dona@padaria.invalid', pipelineTemplate: 'pedidos', branding: { primaryColor: '#B45309' } })).body
  clock.set('2026-12-17T14:00:00.000Z')
  const c2 = (await plat('POST', '/platform/companies', { name: 'Oficina Teste', firstAdminEmail: 'dono@oficina.invalid', pipelineTemplate: 'servicos' })).body
  clock.set('2026-12-17T12:00:00.000Z')
  const r = await plat('GET', '/platform/companies')
  assert.equal(r.status, 200)
  // (o banco de teste também tem as empresas da privada, semeadas no teste anterior; aqui só a ordem relativa importa)
  const ids = r.body.items.map((c: { id: string }) => c.id).filter((id: string) => [c1.companyId, c2.companyId, 'v-a'].includes(id))
  assert.deepEqual(ids, [c2.companyId, c1.companyId, 'v-a'])
  const byId = (id: string) => r.body.items.find((c: { id: string }) => c.id === id)
  const padaria = byId(c1.companyId)
  assert.deepEqual(padaria, { id: c1.companyId, name: 'Padaria Teste', branding: { displayName: 'Padaria Teste', primaryColor: '#B45309' }, createdAt: '2026-12-17T13:00:00.000Z', memberCount: 0, pendingInvites: 1 })
  const va = byId('v-a')
  assert.equal(va.memberCount, 4) // adm, ges, at1 e a convidada que aceitou
  assert.equal(va.pendingInvites, 3) // isento, o de quem já era membro e "tarde" (no relógio atual ainda vale); aceito e revogado não contam
  // o primeiro admin aceita: membros 1, pendentes 0
  assert.equal((await uni.call(tokenFor('dona', { email: 'dona@padaria.invalid' }), 'POST', `/invites/${c1.invite.code}/accept`)).status, 200)
  const depois = (await plat('GET', '/platform/companies')).body.items.find((c: { id: string }) => c.id === c1.companyId)
  assert.equal(depois.memberCount, 1)
  assert.equal(depois.pendingInvites, 0)
  // a lista não traz nada além de nome/marca/contagens
  assert.deepEqual(Object.keys(depois).sort(), ['branding', 'createdAt', 'id', 'memberCount', 'name', 'pendingInvites'])
})

test('PATCH /deals/:id com valueCents: null apaga o valor (o 403 do atendente com valores ocultos está em deals.test.ts)', async () => {
  const adm = uni.as('adm')
  const contact = (await adm('POST', '/contacts', { name: 'Valor Teste', channel: 'site', consent: { given: true, text: 'teste' } })).body
  const pipe = (await adm('POST', '/pipelines', { name: 'Funil Teste', stages: [{ name: 'Aberto', kind: 'open' }, { name: 'Ganho', kind: 'won' }, { name: 'Perdido', kind: 'lost' }] })).body
  const deal = (await adm('POST', '/deals', { contactId: contact.id, pipelineId: pipe.id, title: 'Negócio Teste', valueCents: 150000 })).body
  assert.equal(deal.valueCents, 150000)
  const r = await adm('PATCH', `/deals/${deal.id}`, { valueCents: null })
  assert.equal(r.status, 200)
  assert.equal('valueCents' in r.body, false)
  assert.equal((await db.collection('crm_deals').doc(deal.id).get()).data()!.valueCents, undefined)
  assert.equal((await adm('PATCH', `/deals/${deal.id}`, { valueCents: -1 })).status, 400)
  assert.equal((await adm('PATCH', `/deals/${deal.id}`, { valueCents: 9900 })).body.valueCents, 9900)
})

test('prévia da importação: status explícito (valid / duplicate / invalid) coerente com ok e duplicateOf', async () => {
  const adm = uni.as('adm')
  await adm('POST', '/contacts', { name: 'Existente Teste', channel: 'site', consent: { given: true, text: 'teste' }, phone: '11977770000' })
  const csv = '\uFEFFNome;Telefone\nNova Teste;11977770001\n;11977770002\nCópia Teste;11977770000\nRepetida Teste;11977770001\n'
  const r = await adm('POST', '/contacts/import/preview', { csv, mapping: { name: 'Nome', phone: 'Telefone' }, defaults: { channel: 'site', consentText: 'teste', consentGiven: true } })
  assert.equal(r.status, 200)
  const rows = r.body.rows as Array<{ ok: boolean; status: string; duplicateOf?: unknown }>
  assert.deepEqual(rows.map((x) => x.status), ['valid', 'invalid', 'duplicate', 'duplicate'])
  assert.deepEqual(rows.map((x) => x.ok), [true, false, true, true]) // duplicado tem ok: true (sem erro de validação)
  assert.equal(r.body.validCount, rows.filter((x) => x.status === 'valid').length)
  assert.equal(r.body.duplicateCount, rows.filter((x) => x.status === 'duplicate').length)
  assert.equal(r.body.invalidCount, rows.filter((x) => x.status === 'invalid').length)
})
