// Índices compostos: monta TODAS as combinações de filtros das listas (contatos, negócios, tarefas) e as consultas
// de sugestões e painel, para os papéis admin e atendente. A checagem de índices (installIndexGuard) só aceita
// índice EXATO em firestore.indexes.json — a junção automática de índices não conta, porque não é garantida em
// produção. Nos contatos, também confere que o resultado de cada combinação é o certo (filtros em memória).
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { CONTACT_SCAN } from './contacts.js'
import { installIndexGuard, seedUser, startTestServer, tokenFor, wipeEmulator } from './test/helpers.js'

installIndexGuard()
const CO = 'ix-a'
type Call = (method: string, path: string, body?: unknown) => Promise<{ status: number; body: any }> // eslint-disable-line @typescript-eslint/no-explicit-any
let adm: Call
let at1: Call
let srcId = ''
let pipelineId = ''
let stageId = ''
const contacts: Array<Record<string, any>> = [] // eslint-disable-line @typescript-eslint/no-explicit-any
const scanBackup = { ...CONTACT_SCAN }

before(async () => {
  await wipeEmulator()
  await seedUser('ix-adm', { [CO]: 'admin' })
  await seedUser('ix-at1', { [CO]: 'atendente' })
  await seedUser('ix-at2', { [CO]: 'atendente' })
  const s = await startTestServer({ edition: 'universal' })
  const as = (uid: string): Call => (m, p, b) => s.call(tokenFor(uid), m, p, b, { 'x-company-id': CO })
  adm = as('ix-adm')
  at1 = as('ix-at1')
  srcId = (await adm('POST', '/content-sources', { name: 'Vídeo Teste Índice', kind: 'video' })).body.id
  const consent = { given: true, text: 'teste' }
  const owners = ['ix-adm', 'ix-at1', 'ix-at2', '']
  // 24 contatos com combinações variadas de dono, canal, etiqueta e origem
  for (let i = 0; i < 24; i++) {
    const body = {
      name: `${['Maria', 'Mario', 'Ana', 'Bruno'][i % 4]} Teste ${String(i).padStart(2, '0')}`,
      channel: i % 3 === 0 ? 'instagram' : 'whatsapp',
      tags: i % 2 === 0 ? ['vip'] : [],
      ownerId: owners[i % 4],
      phone: `11 9${String(70000000 + i)}`,
      email: `ix${i}@teste.invalid`,
      instagram: `@ix_teste_${i}`,
      contentSourceId: i % 5 === 0 ? srcId : '',
      consent,
    }
    const r = await adm('POST', '/contacts', body)
    assert.equal(r.status, 201, JSON.stringify(r.body))
    contacts.push(r.body)
  }
  const pipe = await adm('POST', '/pipelines', { name: 'Funil Índice', isDefault: true, stages: [{ name: 'Aberta', kind: 'open' }, { name: 'Ganha', kind: 'won' }, { name: 'Perdida', kind: 'lost' }] })
  assert.equal(pipe.status, 201, JSON.stringify(pipe.body))
  pipelineId = pipe.body.id
  stageId = pipe.body.stages[0].id
  for (const c of contacts.slice(0, 4)) {
    const d = await adm('POST', '/deals', { contactId: c.id, pipelineId, title: 'Negócio Índice', ownerId: c.ownerId || undefined })
    assert.equal(d.status, 201, JSON.stringify(d.body))
    await adm('POST', '/tasks', { title: 'Tarefa Índice', dueAt: '2026-12-01T12:00:00.000Z', contactId: c.id, dealId: d.body.id })
  }
})
after(() => Object.assign(CONTACT_SCAN, scanBackup))

/** Todas as páginas de uma lista de contatos (segue o cursor). */
async function allPages(call: Call, query: URLSearchParams, limit: number) {
  const ids: string[] = []
  let after: string | null = null
  for (let i = 0; i < 100; i++) {
    const q = new URLSearchParams(query)
    q.set('limit', String(limit))
    if (after) q.set('after', after)
    const r = await call('GET', `/contacts?${q}`)
    assert.equal(r.status, 200, `${q}: ${JSON.stringify(r.body)}`)
    ids.push(...r.body.items.map((c: { id: string }) => c.id))
    after = r.body.next
    if (!after) return ids
  }
  throw new Error('cursor não terminou')
}

const qs = (o: Record<string, string | undefined>) => new URLSearchParams(Object.entries(o).filter((e): e is [string, string] => e[1] !== undefined))

test('contatos: toda combinação de filtros (dono, canal, origem, etiqueta, busca) usa índice exato e devolve o resultado certo', async () => {
  const searches: Array<[string | undefined, (c: Record<string, any>) => boolean]> = [ // eslint-disable-line @typescript-eslint/no-explicit-any
    [undefined, () => true],
    ['mar', (c) => c.searchName.startsWith('mar')],
    ['11 970000003', (c) => c.phone === contacts[3].phone],
    ['ix5@teste.invalid', (c) => c.email === 'ix5@teste.invalid'],
    ['@ix_teste_7', (c) => c.instagram === 'ix_teste_7'],
  ]
  let combos = 0
  for (const [who, call, visible] of [
    ['admin', adm, () => true],
    ['atendente', at1, (c: Record<string, unknown>) => c.ownerId === 'ix-at1' || c.ownerId === ''],
  ] as const) {
    for (const owner of [undefined, 'ix-at2', ''])
      for (const channel of [undefined, 'instagram'])
        for (const source of [undefined, srcId, ''])
          for (const tag of [undefined, 'vip'])
            for (const [q, match] of searches) {
              const expected = contacts
                .filter(visible)
                .filter((c) => who === 'atendente' || owner === undefined || c.ownerId === owner)
                .filter((c) => !channel || c.channel === channel)
                .filter((c) => source === undefined || c.contentSourceId === source)
                .filter((c) => !tag || c.tags.includes(tag))
                .filter(match)
                .sort((a, b) => a.searchName.localeCompare(b.searchName) || a.id.localeCompare(b.id))
                .map((c) => c.id)
              const got = await allPages(call, qs({ ownerId: owner, channel, contentSourceId: source, tag, q }), 100)
              assert.deepEqual(got, expected, `${who} dono=${owner} canal=${channel} origem=${source} etiqueta=${tag} busca=${q}`)
              combos++
            }
  }
  assert.equal(combos, 2 * 3 * 2 * 3 * 2 * 5)
})

test('contatos: paginação com filtro em memória (lotes pequenos e teto de leitura) não perde nem repete ninguém', async () => {
  Object.assign(CONTACT_SCAN, { batch: 3, max: 7 })
  try {
    for (const [query, filter] of [
      [qs({ channel: 'whatsapp', tag: 'vip' }), (c: Record<string, any>) => c.channel === 'whatsapp' && c.tags.includes('vip')], // eslint-disable-line @typescript-eslint/no-explicit-any
      [qs({ ownerId: '', channel: 'instagram' }), (c: Record<string, any>) => c.ownerId === '' && c.channel === 'instagram'], // eslint-disable-line @typescript-eslint/no-explicit-any
      [qs({ q: 'mar', tag: 'vip' }), (c: Record<string, any>) => c.searchName.startsWith('mar') && c.tags.includes('vip')], // eslint-disable-line @typescript-eslint/no-explicit-any
    ] as const) {
      const expected = contacts.filter(filter).sort((a, b) => a.searchName.localeCompare(b.searchName) || a.id.localeCompare(b.id)).map((c) => c.id)
      for (const limit of [1, 2, 5]) assert.deepEqual(await allPages(adm, query, limit), expected, `${query} limit=${limit}`)
    }
  } finally {
    Object.assign(CONTACT_SCAN, scanBackup)
  }
})

test('negócios: toda combinação de filtros usa só igualdades (sem índice composto) ou índice exato', async () => {
  const contactId = contacts[0].id
  for (const call of [adm, at1])
    for (const ownerId of [undefined, 'ix-at1', ''])
      for (const p of [undefined, pipelineId])
        for (const st of [undefined, stageId])
          for (const status of [undefined, 'open'])
            for (const c of [undefined, contactId]) {
              const r = await call('GET', `/deals?${qs({ ownerId, pipelineId: p, stageId: st, status, contactId: c, limit: '2' })}`)
              assert.equal(r.status, 200, JSON.stringify(r.body))
            }
})

test('tarefas, sugestões e painel: todas as combinações usam índice exato', async () => {
  const contactId = contacts[0].id
  for (const call of [adm, at1]) {
    for (const scope of ['today', 'overdue', 'upcoming', 'done', 'all'])
      for (const ownerId of [undefined, 'ix-at1'])
        for (const c of [undefined, contactId]) {
          const r = await call('GET', `/tasks?${qs({ scope, ownerId, contactId: c })}`)
          assert.equal(r.status, 200, JSON.stringify(r.body))
        }
    assert.equal((await call('GET', '/suggestions')).status, 200)
    assert.equal((await call('GET', '/dashboard')).status, 200)
  }
})
