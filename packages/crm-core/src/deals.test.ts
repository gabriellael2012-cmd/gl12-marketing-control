// Funil (pipelines) e negócios (deals) pela API HTTP, no emulador.
import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { auditText, db, installIndexGuard, seedUser, startTestServer, wipeEmulator } from './test/helpers.js'

installIndexGuard()
type Call = (method: string, path: string, body?: unknown) => Promise<{ status: number; body: any }> // eslint-disable-line @typescript-eslint/no-explicit-any
let adm: Call, ges: Call, at1: Call, at2: Call, admB: Call
const consent = { given: true, text: 'Pediu orçamento pelo Instagram (teste)' }
const stagesInput = [
  { name: 'Novo contato', kind: 'open' },
  { name: 'Proposta enviada', kind: 'open', staleDays: 2, messageTemplate: 'Oi {nome}!' },
  { name: 'Fechado', kind: 'won' },
  { name: 'Perdido', kind: 'lost' },
]
let pipe: any // eslint-disable-line @typescript-eslint/no-explicit-any
let maria: any // eslint-disable-line @typescript-eslint/no-explicit-any

before(async () => {
  await wipeEmulator()
  await seedUser('adm', { 'd-a': 'admin' }); await seedUser('ges', { 'd-a': 'gestor' })
  await seedUser('at1', { 'd-a': 'atendente' }); await seedUser('at2', { 'd-a': 'atendente' })
  await seedUser('admB', { 'd-b': 'admin' })
  const s = await startTestServer({ edition: 'universal' })
  adm = s.as('adm'); ges = s.as('ges'); at1 = s.as('at1'); at2 = s.as('at2'); admB = s.as('admB')
  pipe = (await adm('POST', '/pipelines', { name: 'Vendas', stages: stagesInput })).body
  maria = (await adm('POST', '/contacts', { name: 'Maria Teste', channel: 'instagram', consent, phone: '11988887777' })).body
})

test('funil: validação (precisa de etapa aberta, ganha e perdida; nomes; staleDays)', async () => {
  assert.equal((await adm('POST', '/pipelines', { name: 'X', stages: [{ name: 'A', kind: 'open' }, { name: 'B', kind: 'won' }] })).status, 400)
  assert.equal((await adm('POST', '/pipelines', { name: 'X', stages: [{ name: 'A', kind: 'open' }, { name: 'B', kind: 'won' }, { name: 'C', kind: 'won' }] })).status, 400)
  assert.equal((await adm('POST', '/pipelines', { name: 'X', stages: [{ name: 'A', kind: 'open' }, { name: 'a', kind: 'won' }, { name: 'C', kind: 'lost' }] })).status, 400) // nome repetido
  assert.equal((await adm('POST', '/pipelines', { name: 'X', stages: [{ name: 'A', kind: 'aberta' }, { name: 'B', kind: 'won' }, { name: 'C', kind: 'lost' }] })).status, 400)
  assert.equal((await adm('POST', '/pipelines', { name: 'X', stages: [{ name: 'A', kind: 'open', staleDays: 0 }, { name: 'B', kind: 'won' }, { name: 'C', kind: 'lost' }] })).status, 400)
  assert.equal((await adm('POST', '/pipelines', { name: '', stages: stagesInput })).status, 400)
  assert.equal(pipe.isDefault, true) // o primeiro funil vira padrão
  assert.equal(pipe.stages.length, 4)
  assert.ok(pipe.stages.every((s: { id: string }) => /^st_/.test(s.id)))
})

test('funil: só admin cria/edita; empresa B não vê nem edita o funil da A', async () => {
  assert.equal((await ges('POST', '/pipelines', { name: 'G', stages: stagesInput })).status, 403)
  assert.equal((await at1('PUT', `/pipelines/${pipe.id}`, { name: 'G', stages: stagesInput })).status, 403)
  assert.equal((await admB('PUT', `/pipelines/${pipe.id}`, { name: 'Invadido', stages: stagesInput })).status, 404)
  assert.equal((await admB('GET', '/pipelines')).body.items.length, 0)
  assert.equal((await at1('GET', '/pipelines')).body.items.length, 1) // todos leem
})

test('negócio: criação (etapa padrão = primeira aberta; valor em centavos; contato desnormalizado); validação', async () => {
  assert.equal((await adm('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, title: 'Site', valueCents: 10.5 })).status, 400)
  assert.equal((await adm('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, title: 'Site', valueCents: -1 })).status, 400)
  assert.equal((await adm('POST', '/deals', { contactId: 'nao-existe', pipelineId: pipe.id, title: 'Site' })).status, 400)
  assert.equal((await adm('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, stageId: 'st_x', title: 'Site' })).status, 400)
  assert.equal((await adm('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, stageId: pipe.stages[3].id, title: 'Site' })).status, 400) // não nasce perdido
  assert.equal((await adm('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, title: 'Site', expectedCloseDate: '2026-02-30' })).status, 400)
  assert.equal((await adm('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, title: 'Site', ownerId: 'quem' })).status, 400) // dono precisa ser membro
  const r = await adm('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, title: 'Site institucional', valueCents: 350000, expectedCloseDate: '2027-01-15' })
  assert.equal(r.status, 201)
  assert.equal(r.body.stageId, pipe.stages[0].id)
  assert.equal(r.body.status, 'open')
  assert.equal(r.body.valueCents, 350000)
  assert.equal(r.body.currency, 'BRL')
  assert.equal(r.body.contactName, 'Maria Teste')
  assert.equal(r.body.ownerId, '')
  assert.ok(r.body.stageEnteredAt)
  // outra empresa não usa contato/funil da A
  assert.equal((await admB('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, title: 'x' })).status, 400)
})

test('mudar de etapa: status espelha a etapa; perdido exige motivo; gera atividade "etapa" + auditoria', async () => {
  const d = (await adm('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, title: 'Loja virtual' })).body
  assert.equal((await adm('PATCH', `/deals/${d.id}/stage`, { stageId: 'st_nada' })).status, 400)
  assert.equal((await adm('PATCH', `/deals/${d.id}/stage`, { stageId: pipe.stages[3].id })).status, 400) // sem motivo
  const p = await adm('PATCH', `/deals/${d.id}/stage`, { stageId: pipe.stages[1].id })
  assert.equal(p.status, 200)
  assert.equal(p.body.stageId, pipe.stages[1].id)
  assert.ok(p.body.stageEnteredAt >= d.stageEnteredAt)
  const lost = await adm('PATCH', `/deals/${d.id}/stage`, { stageId: pipe.stages[3].id, lostReason: 'Preço' })
  assert.equal(lost.body.status, 'lost')
  assert.equal(lost.body.lostReason, 'Preço')
  const won = await adm('PATCH', `/deals/${d.id}/stage`, { stageId: pipe.stages[2].id })
  assert.equal(won.body.status, 'won')
  assert.equal(won.body.lostReason, undefined) // saiu de perdido: motivo é limpo
  const acts = (await adm('GET', `/contacts/${maria.id}/activities`)).body.items.filter((a: { dealId?: string }) => a.dealId === d.id)
  assert.equal(acts.length, 3)
  assert.ok(acts.every((a: { type: string }) => a.type === 'etapa'))
  assert.ok(acts.some((a: { text: string }) => a.text.includes('Novo contato → Proposta enviada')))
  const audit = (await db.collection('crm_audit').where('docId', '==', d.id).get()).docs.map((x) => x.data())
  assert.ok(audit.filter((e) => e.action === 'update').length >= 3)
  assert.equal(JSON.stringify(audit).includes('Preço'), false, 'motivo da perda é texto livre: não vai para a auditoria')
  assert.ok(JSON.stringify(audit).includes('"lostReason":"[dado pessoal]"'))
  // PATCH comum não muda etapa
  assert.equal((await adm('PATCH', `/deals/${d.id}`, { stageId: pipe.stages[0].id })).status, 400)
})

test('nome do contato muda → contactName atualizado nos negócios; auditoria sem dados pessoais', async () => {
  const c = (await adm('POST', '/contacts', { name: 'Paulo Antigo', channel: 'site', consent })).body
  const d = (await adm('POST', '/deals', { contactId: c.id, pipelineId: pipe.id, title: 'Sistema para Paulo' })).body
  assert.equal((await adm('PATCH', `/contacts/${c.id}`, { name: 'Paulo Novo' })).status, 200)
  assert.equal((await adm('GET', `/deals/${d.id}`)).body.contactName, 'Paulo Novo')
  const audit = await auditText('d-a')
  for (const pii of ['Paulo Antigo', 'Paulo Novo', 'Sistema para Paulo', 'Maria Teste', '5511988887777']) assert.equal(audit.includes(pii), false, `auditoria vazou: ${pii}`)
})

test('atendente: só vê/move negócios dele ou sem dono; cria só para si; não passa para outro', async () => {
  const meu = (await at1('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, title: 'Do at1', ownerId: 'at2' })).body
  assert.equal(meu.ownerId, 'at1')
  const c2 = (await at2('POST', '/contacts', { name: 'Cliente do At2', channel: 'whatsapp', consent })).body
  const alheio = (await at2('POST', '/deals', { contactId: c2.id, pipelineId: pipe.id, title: 'Do at2' })).body
  assert.equal((await at1('POST', '/deals', { contactId: c2.id, pipelineId: pipe.id, title: 'x' })).status, 400) // contato que ele não vê
  assert.equal((await at1('GET', `/deals/${alheio.id}`)).status, 404)
  assert.equal((await at1('PATCH', `/deals/${alheio.id}/stage`, { stageId: pipe.stages[1].id })).status, 404)
  assert.equal((await at1('PATCH', `/deals/${alheio.id}`, { title: 'x' })).status, 404)
  assert.equal((await at1('PATCH', `/deals/${meu.id}`, { ownerId: 'at2' })).status, 403)
  const lista = (await at1('GET', `/deals?pipelineId=${pipe.id}&limit=200`)).body.items
  assert.ok(lista.every((d: { ownerId: string }) => d.ownerId === 'at1' || d.ownerId === ''))
  assert.ok(lista.some((d: { id: string }) => d.id === meu.id))
  assert.equal((await at1('DELETE', `/deals/${meu.id}`)).status, 403)
  assert.equal((await ges('DELETE', `/deals/${meu.id}`)).status, 403)
})

test('valores ocultos para atendente quando a empresa configura', async () => {
  const d = (await adm('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, title: 'Com valor', valueCents: 99900 })).body
  assert.equal((await at1('GET', `/deals/${d.id}`)).body.valueCents, 99900)
  assert.equal((await adm('PATCH', '/settings', { hideValuesFromAtendente: true })).status, 200)
  const visto = await at1('GET', `/deals/${d.id}`)
  assert.equal(visto.status, 200)
  assert.equal('valueCents' in visto.body, false)
  assert.ok((await at1('GET', `/deals?pipelineId=${pipe.id}`)).body.items.every((x: object) => !('valueCents' in x)))
  assert.equal((await at1('PATCH', `/deals/${d.id}`, { valueCents: 1 })).status, 403)
  assert.equal((await at1('PATCH', `/deals/${d.id}`, { valueCents: null })).status, 403)
  assert.equal((await ges('GET', `/deals/${d.id}`)).body.valueCents, 99900) // gestor continua vendo
  assert.equal((await adm('PATCH', '/settings', { hideValuesFromAtendente: false })).status, 200)
})

test('filtros e paginação de negócios; empresa B não lista negócios da A', async () => {
  const p1 = await adm('GET', `/deals?pipelineId=${pipe.id}&limit=2`)
  assert.equal(p1.body.items.length, 2)
  assert.ok(p1.body.next)
  const p2 = await adm('GET', `/deals?pipelineId=${pipe.id}&limit=2&after=${p1.body.next}`)
  assert.ok(p2.body.items.every((d: { id: string }) => !p1.body.items.some((x: { id: string }) => x.id === d.id)))
  assert.ok((await adm('GET', '/deals?status=won')).body.items.every((d: { status: string }) => d.status === 'won'))
  assert.equal((await adm('GET', '/deals?status=ganho')).status, 400)
  assert.ok((await adm('GET', `/deals?contactId=${maria.id}`)).body.items.every((d: { contactId: string }) => d.contactId === maria.id))
  assert.equal((await admB('GET', '/deals')).body.items.length, 0)
  assert.equal((await adm('GET', '/deals?after=a/b')).status, 400)
})

test('editar funil: mantém ids; remover etapa com negócios → 409; mudar tipo de etapa com negócios → 409; renomear ok', async () => {
  const withIds = pipe.stages.map((s: object) => ({ ...s }))
  const renamed = withIds.map((s: { name: string }, i: number) => (i === 0 ? { ...s, name: 'Primeiro contato' } : s))
  const r = await adm('PUT', `/pipelines/${pipe.id}`, { name: 'Vendas', stages: renamed })
  assert.equal(r.status, 200)
  assert.equal(r.body.stages[0].id, pipe.stages[0].id)
  assert.equal(r.body.stages[0].name, 'Primeiro contato')
  assert.equal((await adm('PUT', `/pipelines/${pipe.id}`, { name: 'Vendas', stages: renamed.slice(1).concat([{ name: 'Extra', kind: 'open' }]) })).status, 409)
  assert.equal((await adm('PUT', `/pipelines/${pipe.id}`, { name: 'Vendas', stages: renamed.map((s: { kind: string }, i: number) => (i === 0 ? { ...s, kind: 'won' } : s)) })).status, 409)
  assert.equal((await adm('PUT', `/pipelines/${pipe.id}`, { name: 'Vendas', stages: [...renamed, { id: 'st_inventado', name: 'Y', kind: 'open' }] })).status, 400)
  // etapa sem negócios pode sair; etapa nova ganha id
  const extra = await adm('PUT', `/pipelines/${pipe.id}`, { name: 'Vendas', stages: [...renamed, { name: 'Pós-venda', kind: 'open' }] })
  assert.equal(extra.status, 200)
  const nova = extra.body.stages.find((s: { name: string }) => s.name === 'Pós-venda')
  assert.ok(nova.id)
  assert.equal((await adm('PUT', `/pipelines/${pipe.id}`, { name: 'Vendas', stages: extra.body.stages.filter((s: { id: string }) => s.id !== nova.id) })).status, 200)
  // segundo funil marcado como padrão desmarca o primeiro
  const p2 = (await adm('POST', '/pipelines', { name: 'Outro', stages: stagesInput, isDefault: true })).body
  const list = (await adm('GET', '/pipelines')).body.items
  assert.equal(list[0].id, p2.id)
  assert.equal(list.filter((p: { isDefault: boolean }) => p.isDefault).length, 1)
})

test('apagar negócio: só admin; leva as tarefas dele', async () => {
  const d = (await adm('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, title: 'Apagável' })).body
  const t = (await adm('POST', '/tasks', { title: 'Ligar', dueAt: '2027-01-02T12:00:00.000Z', dealId: d.id })).body
  assert.equal(t.contactId, maria.id) // contato herdado do negócio
  assert.equal((await adm('DELETE', `/deals/${d.id}`)).status, 204)
  assert.equal((await adm('GET', `/deals/${d.id}`)).status, 404)
  assert.equal((await db.collection('crm_tasks').doc(t.id).get()).exists, false)
  assert.equal((await admB('DELETE', `/deals/${d.id}`)).status, 404)
})

test('remover etapa e mover negócio para ela ao mesmo tempo: nunca sobra negócio em etapa que não existe', async () => {
  const base = [{ name: 'Entrada', kind: 'open' }, { name: 'Ganho', kind: 'won' }, { name: 'Perda', kind: 'lost' }]
  const p = (await adm('POST', '/pipelines', { name: 'Funil Corrida Teste', stages: [...base, { name: 'Alvo', kind: 'open' }] })).body
  const deal = (await adm('POST', '/deals', { contactId: maria.id, pipelineId: p.id, title: 'Corrida Teste' })).body
  const entrada = p.stages[0].id
  const resultados = new Set<string>()
  let current = p
  for (let i = 0; i < 6; i++) {
    const alvo = current.stages.find((s: { name: string }) => s.name === 'Alvo').id
    const semAlvo = current.stages.filter((s: { id: string }) => s.id !== alvo).map(({ id, name, kind }: { id: string; name: string; kind: string }) => ({ id, name, kind }))
    const [rem, mov] = await Promise.all([
      adm('PUT', `/pipelines/${p.id}`, { name: current.name, stages: semAlvo }),
      adm('PATCH', `/deals/${deal.id}/stage`, { stageId: alvo }),
    ])
    resultados.add(`${rem.status}/${mov.status}`)
    // exatamente uma das duas vence
    assert.ok((rem.status === 200 && [400, 409].includes(mov.status)) || (mov.status === 200 && rem.status === 409), `remover ${rem.status} ${JSON.stringify(rem.body)} / mover ${mov.status} ${JSON.stringify(mov.body)}`)
    const funil = (await adm('GET', '/pipelines')).body.items.find((x: { id: string }) => x.id === p.id)
    const negocio = (await adm('GET', `/deals/${deal.id}`)).body
    assert.ok(funil.stages.some((s: { id: string }) => s.id === negocio.stageId), 'negócio ficou numa etapa que não existe mais')
    // volta ao estado inicial: negócio na Entrada e etapa Alvo existindo
    if (negocio.stageId !== entrada) assert.equal((await adm('PATCH', `/deals/${deal.id}/stage`, { stageId: entrada })).status, 200)
    if (!funil.stages.some((s: { name: string }) => s.name === 'Alvo')) {
      const r = await adm('PUT', `/pipelines/${p.id}`, { name: funil.name, stages: [...funil.stages.map(({ id, name, kind }: { id: string; name: string; kind: string }) => ({ id, name, kind })), { name: 'Alvo', kind: 'open' }] })
      assert.equal(r.status, 200, JSON.stringify(r.body))
      current = r.body
    } else current = funil
  }
  assert.ok(resultados.size >= 1)
})
