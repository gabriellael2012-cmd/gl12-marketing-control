// Contatos, histórico e origem por vídeo, pela API HTTP (Express) no emulador do Firestore.
import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { auditText, db, installIndexGuard, seedUser, startTestServer, tokenFor, wipeEmulator } from './test/helpers.js'

installIndexGuard()
type U = string
const adm = 'adm', ges = 'ges', at1 = 'at1', at2 = 'at2', admB = 'admB'
let call: (u: U, method: string, path: string, body?: unknown, headers?: Record<string, string>) => Promise<{ status: number; body: any }> // eslint-disable-line @typescript-eslint/no-explicit-any
let base = ''
const tokenOf = (u: U) => tokenFor(u)
before(async () => {
  await wipeEmulator()
  await seedUser(adm, { 'c2-a': 'admin' }); await seedUser(ges, { 'c2-a': 'gestor' })
  await seedUser(at1, { 'c2-a': 'atendente' }); await seedUser(at2, { 'c2-a': 'atendente' })
  await seedUser(admB, { 'c2-b': 'admin' })
  const s = await startTestServer({ edition: 'universal' })
  base = s.base
  call = (u, method, path, body, headers = {}) => s.call(tokenFor(u), method, path, body, headers)
})

const consent = { given: true, text: 'Aceitou receber contato pelo WhatsApp (teste)' }
const novo = (o: Record<string, unknown> = {}) => ({ name: 'Maria Teste', channel: 'instagram', consent, ...o })

test('criar exige nome, canal de origem e consentimento; normaliza telefone, @ e etiquetas', async () => {
  assert.equal((await call(adm, 'POST', '/contacts', { name: 'Sem origem', consent })).status, 400)
  assert.equal((await call(adm, 'POST', '/contacts', { name: 'Sem consent', channel: 'site' })).status, 400)
  assert.equal((await call(adm, 'POST', '/contacts', novo({ email: 'ruim' }))).status, 400)
  const r = await call(adm, 'POST', '/contacts', novo({ phone: '(11) 91234-5678', instagram: '@Maria.Teste', tags: ['Quente', ' quente ', 'Móveis'] }))
  assert.equal(r.status, 201)
  assert.equal(r.body.phone, '5511912345678')
  assert.equal(r.body.instagram, 'maria.teste')
  assert.deepEqual(r.body.tags.sort(), ['moveis', 'quente'])
  assert.equal(r.body.companyId, 'c2-a')
  assert.equal(r.body.consent.recordedBy, 'adm')
})

test('duplicado (telefone) → 409 com o id do existente; outra empresa pode ter o mesmo telefone', async () => {
  const dup = await call(adm, 'POST', '/contacts', novo({ name: 'Outra Pessoa', phone: '11912345678' }))
  assert.equal(dup.status, 409)
  assert.ok(dup.body.duplicateOf)
  assert.equal((await call(admB, 'POST', '/contacts', novo({ name: 'Cliente da B', phone: '11912345678' }))).status, 201)
})

test('isolamento por HTTP: empresa B não vê, edita, apaga nem lista contato da A; X-Company-Id alheio → 403', async () => {
  const c = (await call(adm, 'POST', '/contacts', novo({ name: 'Só da A' }))).body
  assert.equal((await call(admB, 'GET', `/contacts/${c.id}`)).status, 404)
  assert.equal((await call(admB, 'PATCH', `/contacts/${c.id}`, { city: 'x' })).status, 404)
  assert.equal((await call(admB, 'DELETE', `/contacts/${c.id}`)).status, 404)
  assert.equal((await call(admB, 'GET', `/contacts/${c.id}/activities`)).status, 404)
  assert.equal((await call(admB, 'POST', `/contacts/${c.id}/activities`, { type: 'nota', text: 'x' })).status, 404)
  const l = await call(admB, 'GET', '/contacts?limit=100')
  assert.ok(l.body.items.every((i: { companyId: string }) => i.companyId === 'c2-b'))
  assert.equal((await call(admB, 'GET', '/contacts', undefined, { 'x-company-id': 'c2-a' })).status, 403)
})

test('busca: nome sem acento/prefixo, telefone, e-mail, @instagram e etiqueta', async () => {
  await call(adm, 'POST', '/contacts', novo({ name: 'João Ávila', email: 'Joao@Exemplo.com', tags: ['frio'] }))
  const nome = await call(adm, 'GET', '/contacts?q=joao')
  assert.deepEqual(nome.body.items.map((i: { name: string }) => i.name), ['João Ávila'])
  assert.equal((await call(adm, 'GET', '/contacts?q=11912345678')).body.items[0].name, 'Maria Teste')
  assert.equal((await call(adm, 'GET', '/contacts?q=joao@exemplo.com')).body.items.length, 1)
  assert.equal((await call(adm, 'GET', '/contacts?q=@maria.teste')).body.items.length, 1)
  assert.equal((await call(adm, 'GET', '/contacts?tag=Frio')).body.items.length, 1)
  assert.equal((await call(adm, 'GET', '/contacts?q=zzzz')).body.items.length, 0)
})

test('paginação por cursor', async () => {
  for (let i = 0; i < 5; i++) await call(adm, 'POST', '/contacts', novo({ name: `Pag ${i}` }))
  const p1 = await call(adm, 'GET', '/contacts?q=pag&limit=2')
  assert.equal(p1.body.items.length, 2); assert.ok(p1.body.next)
  const p2 = await call(adm, 'GET', `/contacts?q=pag&limit=2&after=${encodeURIComponent(p1.body.next)}`)
  const p3 = await call(adm, 'GET', `/contacts?q=pag&limit=2&after=${encodeURIComponent(p2.body.next)}`)
  const nomes = [...p1.body.items, ...p2.body.items, ...p3.body.items].map((i: { name: string }) => i.name)
  assert.deepEqual(nomes, ['Pag 0', 'Pag 1', 'Pag 2', 'Pag 3', 'Pag 4'])
  assert.equal(p3.body.next, null)
})

test('atendente: cria só para si, vê os dele e os sem dono, não vê os de outro atendente, não passa contato a outro', async () => {
  const meu = (await call(at1, 'POST', '/contacts', novo({ name: 'Do At1', ownerId: 'at2' }))).body
  assert.equal(meu.ownerId, 'at1')
  const alheio = (await call(at2, 'POST', '/contacts', novo({ name: 'Do At2' }))).body
  const semDono = (await call(ges, 'POST', '/contacts', novo({ name: 'Sem Dono' }))).body
  assert.equal(semDono.ownerId, '')
  assert.equal((await call(at1, 'GET', `/contacts/${alheio.id}`)).status, 404)
  assert.equal((await call(at1, 'PATCH', `/contacts/${alheio.id}`, { city: 'x' })).status, 404)
  assert.equal((await call(at1, 'GET', `/contacts/${semDono.id}`)).status, 200)
  assert.equal((await call(at1, 'PATCH', `/contacts/${semDono.id}`, { ownerId: 'at2' })).status, 403)
  assert.equal((await call(at1, 'PATCH', `/contacts/${semDono.id}`, { ownerId: 'at1' })).body.ownerId, 'at1')
  const nomes = (await call(at1, 'GET', '/contacts?limit=100')).body.items.map((i: { name: string }) => i.name)
  assert.ok(nomes.includes('Do At1') && !nomes.includes('Do At2'))
  assert.equal((await call(at1, 'DELETE', `/contacts/${meu.id}`)).status, 403)
})

test('origem por vídeo: catálogo (atendente não edita), contato com origem, filtro, origem inexistente recusada', async () => {
  assert.equal((await call(at1, 'POST', '/content-sources', { name: 'Seu Paulo', kind: 'video' })).status, 403)
  assert.equal((await call(adm, 'POST', '/content-sources', { name: 'x', kind: 'tv' })).status, 400)
  const src = (await call(ges, 'POST', '/content-sources', { name: 'Vídeo Seu Paulo', kind: 'video', publishedAt: '2026-12-13' })).body
  assert.equal(src.companyId, 'c2-a')
  assert.equal((await call(adm, 'POST', '/contacts', novo({ name: 'Veio do vídeo', contentSourceId: 'nao-existe' }))).status, 400)
  const outraEmpresa = (await call(admB, 'POST', '/content-sources', { name: 'Da B', kind: 'post' })).body
  assert.equal((await call(adm, 'POST', '/contacts', novo({ name: 'Origem alheia', contentSourceId: outraEmpresa.id }))).status, 400)
  const c = await call(adm, 'POST', '/contacts', novo({ name: 'Veio do vídeo', contentSourceId: src.id }))
  assert.equal(c.status, 201)
  const f = await call(adm, 'GET', `/contacts?contentSourceId=${src.id}`)
  assert.deepEqual(f.body.items.map((i: { name: string }) => i.name), ['Veio do vídeo'])
  assert.ok((await call(at1, 'GET', '/content-sources')).body.items.length >= 1)
  assert.equal((await call(admB, 'GET', '/content-sources')).body.items.every((i: { companyId: string }) => i.companyId === 'c2-b'), true)
})

test('histórico: nota, ligação; mais recente primeiro; validação; atendente só no contato visível', async () => {
  const c = (await call(adm, 'POST', '/contacts', novo({ name: 'Com histórico' }))).body
  assert.equal((await call(adm, 'POST', `/contacts/${c.id}/activities`, { type: 'sms', text: 'x' })).status, 400)
  await call(adm, 'POST', `/contacts/${c.id}/activities`, { type: 'nota', text: 'primeira' })
  await new Promise((r) => setTimeout(r, 15))
  await call(ges, 'POST', `/contacts/${c.id}/activities`, { type: 'ligacao', text: 'segunda' })
  const h = (await call(adm, 'GET', `/contacts/${c.id}/activities`)).body.items
  assert.deepEqual(h.map((a: { text: string }) => a.text), ['segunda', 'primeira'])
  assert.equal(h[0].createdBy, 'ges')
  assert.equal((await call(at1, 'GET', `/contacts/${c.id}/activities`)).status, 200) // contato sem dono: atendente vê e pode registrar
  assert.equal((await call(at1, 'POST', `/contacts/${c.id}/activities`, { type: 'nota', text: 'do at1' })).status, 201)
  const deOutro = (await call(ges, 'POST', '/contacts', novo({ name: 'Dono é o gestor', ownerId: 'ges' }))).body
  assert.equal((await call(at1, 'GET', `/contacts/${deOutro.id}/activities`)).status, 404)
  assert.equal((await call(at1, 'POST', `/contacts/${deOutro.id}/activities`, { type: 'nota', text: 'x' })).status, 404)
})

test('apagar a pedido do titular (LGPD): só admin; leva o histórico; auditoria não guarda dados pessoais', async () => {
  const c = (await call(adm, 'POST', '/contacts', novo({ name: 'Zé Apagável', phone: '21987654321', email: 'ze@apagar.com', consent: { given: true, text: 'Aceite sigiloso do Zé (teste)' } }))).body
  await call(adm, 'POST', `/contacts/${c.id}/activities`, { type: 'nota', text: 'conversa sigilosa do Zé' })
  assert.equal((await call(adm, 'PATCH', `/contacts/${c.id}`, { city: 'Niterói', consent: { given: true, text: 'Novo aceite sigiloso do Zé (teste)' } })).status, 200)
  // negócio, tarefa e decisões sobre sugestões ligadas ao contato (e uma de outro contato, que deve ficar)
  const pipe = (await call(adm, 'POST', '/pipelines', { name: 'Funil LGPD Teste', stages: [{ name: 'Aberta', kind: 'open' }, { name: 'Ganha', kind: 'won' }, { name: 'Perdida', kind: 'lost' }] })).body
  const deal = (await call(adm, 'POST', '/deals', { contactId: c.id, pipelineId: pipe.id, title: 'Negócio do Zé' })).body
  assert.equal((await call(adm, 'POST', '/tasks', { title: 'Ligar para o Zé', dueAt: '2026-12-20T12:00:00.000Z', dealId: deal.id })).status, 201)
  const outro = (await call(adm, 'POST', '/contacts', novo({ name: 'Outro Mantido Teste' }))).body
  const sug = (key: string, extra: Record<string, string>) => db.collection('crm_suggestions').doc(`c2-a_${key}`).set({ companyId: 'c2-a', key, rule: 'novo_contato', state: 'dismissed', reason: 'motivo do Zé', ...extra })
  await sug(`novo_contato:${c.id}`, { contactId: c.id })
  await sug(`negocio_parado:${deal.id}`, { dealId: deal.id })
  await sug(`novo_contato:${outro.id}`, { contactId: outro.id })
  assert.equal((await call(ges, 'DELETE', `/contacts/${c.id}`)).status, 403)
  assert.equal((await call(adm, 'DELETE', `/contacts/${c.id}`)).status, 204)
  assert.equal((await call(adm, 'GET', `/contacts/${c.id}`)).status, 404)
  for (const col of ['crm_activities', 'crm_deals', 'crm_tasks', 'crm_suggestions'])
    assert.equal((await db.collection(col).where('contactId', '==', c.id).get()).size, 0, `${col} sobrou`)
  for (const col of ['crm_tasks', 'crm_suggestions'])
    assert.equal((await db.collection(col).where('dealId', '==', deal.id).get()).size, 0, `${col} (pelo negócio) sobrou`)
  assert.equal((await db.collection('crm_suggestions').doc(`c2-a_novo_contato:${outro.id}`).get()).exists, true, 'sugestão de outro contato não pode sumir')
  const audit = await auditText('c2-a')
  for (const pii of ['Zé Apagável', '5521987654321', 'ze@apagar.com', 'conversa sigilosa', 'Niterói', 'Aceite sigiloso', 'Negócio do Zé', 'Ligar para o Zé', 'motivo do Zé']) assert.equal(audit.includes(pii), false, `auditoria vazou: ${pii}`)
  assert.ok(audit.includes(c.id)) // mas o fato (quem/quando/qual id) fica
})

test('entrada ruim: JSON inválido → 400; erro não vaza detalhes', async () => {
  const r = await fetch(base + '/contacts', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${tokenOf(adm)}` }, body: '{ruim' })
  assert.equal(r.status, 400)
  assert.deepEqual(await r.json(), { error: 'JSON inválido.' })
})
