// Painel com números reais, pela API HTTP no emulador (agregações count/sum do Firestore).
import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { installIndexGuard, seedUser, startTestServer, testClock, wipeEmulator } from './test/helpers.js'

installIndexGuard()
type Call = (method: string, path: string, body?: unknown) => Promise<{ status: number; body: any }> // eslint-disable-line @typescript-eslint/no-explicit-any
let adm: Call, at1: Call, admB: Call, admVazio: Call
const clock = testClock('2026-11-01T15:00:00.000Z')
const consent = { given: true, text: 'Teste' }

before(async () => {
  await wipeEmulator()
  await seedUser('adm', { 'p-a': 'admin' }); await seedUser('at1', { 'p-a': 'atendente' })
  await seedUser('admB', { 'p-b': 'admin' }); await seedUser('vazio', { 'p-v': 'admin' })
  const s = await startTestServer({ edition: 'universal', now: clock.now })
  adm = s.as('adm'); at1 = s.as('at1'); admB = s.as('admB'); admVazio = s.as('vazio')
})

test('empresa sem dados: tudo zero / vazio (nada inventado)', async () => {
  const r = await admVazio('GET', '/dashboard')
  assert.equal(r.status, 200)
  assert.deepEqual(r.body.contacts, { total: 0, last7d: 0, last30d: 0 })
  assert.deepEqual(r.body.dealsByStage, [])
  assert.equal(r.body.staleDeals, 0)
  assert.deepEqual(r.body.tasks, { overdue: 0, today: 0 })
  assert.deepEqual(r.body.bySource, [{ contentSourceId: '', name: 'Sem origem', contacts: 0, wonDeals: 0, wonValueCents: 0 }])
  assert.ok(r.body.byChannel.every((c: { contacts: number }) => c.contacts === 0))
})

test('números reais: contatos 7/30 dias, negócios por etapa com soma, parados, tarefas, por origem e canal; isolamento e atendente', async () => {
  const video = (await adm('POST', '/content-sources', { name: 'Vídeo Seu Paulo', kind: 'video' })).body
  const pipe = (await adm('POST', '/pipelines', { name: 'Vendas', stages: [{ name: 'Novo', kind: 'open', staleDays: 10 }, { name: 'Ganho', kind: 'won' }, { name: 'Perdido', kind: 'lost' }] })).body
  const [novo, ganho, perdido] = pipe.stages
  // 01/11: contato antigo (sem origem)
  const antigo = (await adm('POST', '/contacts', { name: 'Antigo Teste', channel: 'site', consent })).body
  assert.equal((await adm('POST', '/deals', { contactId: antigo.id, pipelineId: pipe.id, title: 'd1', valueCents: 1000 })).status, 201)
  // 25/11: contatos vindos do vídeo
  clock.set('2026-11-25T15:00:00.000Z')
  const v1 = (await adm('POST', '/contacts', { name: 'Do Vídeo Um', channel: 'instagram', consent, contentSourceId: video.id })).body
  const v2 = (await at1('POST', '/contacts', { name: 'Do Vídeo Dois', channel: 'instagram', consent, contentSourceId: video.id })).body
  const d2 = (await adm('POST', '/deals', { contactId: v1.id, pipelineId: pipe.id, title: 'd2', valueCents: 250000 })).body
  const d3 = (await at1('POST', '/deals', { contactId: v2.id, pipelineId: pipe.id, title: 'd3', valueCents: 70000 })).body
  const d4 = (await adm('POST', '/deals', { contactId: v1.id, pipelineId: pipe.id, title: 'd4 sem valor' })).body
  await adm('PATCH', `/deals/${d2.id}/stage`, { stageId: ganho.id })
  await at1('PATCH', `/deals/${d3.id}/stage`, { stageId: ganho.id })
  await adm('PATCH', `/deals/${d4.id}/stage`, { stageId: perdido.id, lostReason: 'Sem retorno' })
  // 30/11: hoje
  clock.set('2026-11-30T15:00:00.000Z')
  await adm('POST', '/contacts', { name: 'Novo Hoje', channel: 'whatsapp', consent })
  await adm('POST', '/tasks', { title: 'Atrasada', dueAt: '2026-11-29T12:00:00Z' })
  await adm('POST', '/tasks', { title: 'Hoje', dueAt: '2026-11-30T20:00:00Z' })
  await adm('POST', '/tasks', { title: 'Amanhã', dueAt: '2026-12-01T13:00:00Z' })
  // outra empresa com dados que NÃO podem aparecer
  await admB('POST', '/contacts', { name: 'Cliente B', channel: 'instagram', consent })

  const r = (await adm('GET', '/dashboard')).body
  assert.deepEqual(r.contacts, { total: 4, last7d: 3, last30d: 4 }) // 01/11 ainda está dentro de 30 dias
  const st = (id: string) => r.dealsByStage.find((x: { stageId: string }) => x.stageId === id)
  assert.deepEqual(st(novo.id), { pipelineId: pipe.id, stageId: novo.id, stageName: 'Novo', kind: 'open', count: 1, valueCents: 1000 })
  assert.equal(st(ganho.id).count, 2); assert.equal(st(ganho.id).valueCents, 320000)
  assert.equal(st(perdido.id).count, 1); assert.equal(st(perdido.id).valueCents, 0) // sem valor informado não vira número
  assert.equal(r.staleDeals, 1) // d1 parado há 29 dias (limite da etapa: 10)
  assert.deepEqual(r.tasks, { overdue: 1, today: 1 })
  const src = r.bySource.find((x: { contentSourceId: string }) => x.contentSourceId === video.id)
  assert.deepEqual(src, { contentSourceId: video.id, name: 'Vídeo Seu Paulo', contacts: 2, wonDeals: 2, wonValueCents: 320000 })
  assert.equal(r.bySource.find((x: { contentSourceId: string }) => x.contentSourceId === '').contacts, 2)
  assert.equal(r.byChannel.find((x: { channel: string }) => x.channel === 'instagram').contacts, 2)
  assert.equal(r.byChannel.find((x: { channel: string }) => x.channel === 'whatsapp').contacts, 1)
  assert.equal(r.generatedAt, clock.now().toISOString())
  assert.equal(r.valuesHidden, undefined)

  // empresa B: só os números dela
  const b = (await admB('GET', '/dashboard')).body
  assert.deepEqual(b.contacts, { total: 1, last7d: 1, last30d: 1 })
  assert.deepEqual(b.dealsByStage, [])
  assert.deepEqual(b.tasks, { overdue: 0, today: 0 })

  // atendente: só o que é dele ou sem dono (o contato v2 e o negócio d3 são dele; os do admin são sem dono)
  await adm('PATCH', `/deals/${d2.id}`, { ownerId: 'adm' })
  const aRes = await at1('GET', '/dashboard')
  assert.equal(aRes.status, 200) // decisão do dono: atendente vê o painel (só com os números dele e os sem dono)
  const a = aRes.body
  const aGanho = a.dealsByStage.find((x: { stageId: string }) => x.stageId === ganho.id)
  assert.equal(aGanho.count, 1); assert.equal(aGanho.valueCents, 70000)
  // valores ocultos para atendente
  await adm('PATCH', '/settings', { hideValuesFromAtendente: true })
  const h = (await at1('GET', '/dashboard')).body
  assert.equal(h.valuesHidden, true)
  assert.ok(h.dealsByStage.every((x: { valueCents: number }) => x.valueCents === 0))
  assert.ok(h.bySource.every((x: { wonValueCents: number }) => x.wonValueCents === 0))
  assert.equal((await adm('GET', '/dashboard')).body.dealsByStage.find((x: { stageId: string }) => x.stageId === ganho.id).valueCents, 320000)
})
