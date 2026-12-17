// Tarefas (escopos com fuso de São Paulo) e próxima melhor ação (regras), pela API HTTP no emulador.
import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { businessDayBounds } from './time.js'
import { fillTemplate } from './suggestions.js'
import { auditText, db, installIndexGuard, seedUser, startTestServer, testClock, wipeEmulator } from './test/helpers.js'

installIndexGuard()
type Call = (method: string, path: string, body?: unknown) => Promise<{ status: number; body: any }> // eslint-disable-line @typescript-eslint/no-explicit-any
let adm: Call, ges: Call, at1: Call, at2: Call, admB: Call
// 10/12/2026 12:00 em São Paulo (15:00 UTC)
const clock = testClock('2026-12-10T15:00:00.000Z')
const consent = { given: true, text: 'Cadastro de teste' }

before(async () => {
  await wipeEmulator()
  await seedUser('adm', { 't-a': 'admin' }, { displayName: 'Ana Admin' }); await seedUser('ges', { 't-a': 'gestor' })
  await seedUser('at1', { 't-a': 'atendente' }); await seedUser('at2', { 't-a': 'atendente' })
  await seedUser('admB', { 't-b': 'admin' })
  const s = await startTestServer({ edition: 'universal', now: clock.now })
  adm = s.as('adm'); ges = s.as('ges'); at1 = s.as('at1'); at2 = s.as('at2'); admB = s.as('admB')
})

test('"hoje" no fuso de São Paulo', () => {
  const { start, end } = businessDayBounds(new Date('2026-12-11T02:30:00.000Z')) // 23:30 do dia 10 em SP
  assert.equal(start.toISOString(), '2026-12-10T03:00:00.000Z')
  assert.equal(end.toISOString(), '2026-12-11T03:00:00.000Z')
})

test('tarefas: validação, escopos sem sobreposição, concluir gera atividade, reabrir', async () => {
  clock.set('2026-12-10T15:00:00.000Z')
  const c = (await adm('POST', '/contacts', { name: 'Cliente Tarefa', channel: 'site', consent })).body
  assert.equal((await adm('POST', '/tasks', { title: '', dueAt: '2026-12-10T18:00:00Z' })).status, 400)
  assert.equal((await adm('POST', '/tasks', { title: 'x', dueAt: 'amanhã' })).status, 400)
  assert.equal((await adm('POST', '/tasks', { title: 'x', dueAt: '2026-12-10T18:00:00Z', status: 'done' })).status, 400)
  assert.equal((await adm('POST', '/tasks', { title: 'x', dueAt: '2026-12-10T18:00:00Z', contactId: 'nao-existe' })).status, 400)
  const atrasada = (await adm('POST', '/tasks', { title: 'Atrasada', dueAt: '2026-12-09T15:00:00.000Z', contactId: c.id })).body
  const hojeCedo = (await adm('POST', '/tasks', { title: 'Hoje cedo (já passou)', dueAt: '2026-12-10T12:00:00.000Z' })).body
  const hoje = (await adm('POST', '/tasks', { title: 'Hoje à noite', dueAt: '2026-12-11T02:00:00.000Z' })).body // 23:00 SP
  const amanha = (await adm('POST', '/tasks', { title: 'Amanhã', dueAt: '2026-12-11T04:00:00.000Z' })).body // 01:00 SP do dia 11
  assert.equal(atrasada.ownerId, 'adm') // padrão: quem criou
  assert.equal(atrasada.status, 'open')
  const ids = async (scope: string) => (await adm('GET', `/tasks?scope=${scope}`)).body.items.map((t: { id: string }) => t.id)
  assert.deepEqual(await ids('overdue'), [atrasada.id, hojeCedo.id])
  assert.deepEqual(await ids('today'), [hoje.id])
  assert.deepEqual(await ids('upcoming'), [amanha.id])
  assert.equal((await adm('GET', '/tasks?scope=ontem')).status, 400)
  // concluir
  const done = await adm('PATCH', `/tasks/${atrasada.id}`, { status: 'done' })
  assert.equal(done.body.status, 'done')
  assert.equal(done.body.doneAt, clock.now().toISOString())
  assert.deepEqual(await ids('done'), [atrasada.id])
  assert.ok(!(await ids('overdue')).includes(atrasada.id))
  const acts = (await adm('GET', `/contacts/${c.id}/activities`)).body.items
  assert.equal(acts[0].type, 'tarefa')
  assert.equal(acts[0].text, 'Tarefa concluída: Atrasada')
  // reabrir apaga doneAt
  const reopened = await adm('PATCH', `/tasks/${atrasada.id}`, { status: 'open' })
  assert.equal(reopened.body.status, 'open')
  assert.equal('doneAt' in reopened.body, false)
  // tarefas do contato
  const doContato = (await adm('GET', `/tasks?contactId=${c.id}`)).body.items
  assert.deepEqual(doContato.map((t: { id: string }) => t.id), [atrasada.id])
  assert.ok((await ids('all')).length >= 4)
})

test('tarefas: atendente só as dele ou sem dono; dono apaga a própria; gestor apaga qualquer; empresa B não vê', async () => {
  const minha = (await at1('POST', '/tasks', { title: 'Minha', dueAt: '2026-12-12T12:00:00Z', ownerId: 'at2' })).body
  assert.equal(minha.ownerId, 'at1')
  const deOutro = (await at2('POST', '/tasks', { title: 'Do at2', dueAt: '2026-12-12T12:00:00Z' })).body
  const semDono = (await ges('POST', '/tasks', { title: 'Sem dono', dueAt: '2026-12-12T12:00:00Z', ownerId: '' })).body
  assert.equal(semDono.ownerId, '')
  const vistas = (await at1('GET', '/tasks?scope=all')).body.items.map((t: { id: string }) => t.id)
  assert.ok(vistas.includes(minha.id) && vistas.includes(semDono.id) && !vistas.includes(deOutro.id))
  assert.equal((await at1('PATCH', `/tasks/${deOutro.id}`, { title: 'x' })).status, 404)
  assert.equal((await at1('DELETE', `/tasks/${deOutro.id}`)).status, 404)
  assert.equal((await at1('DELETE', `/tasks/${semDono.id}`)).status, 403) // não é dono
  assert.equal((await at1('PATCH', `/tasks/${minha.id}`, { ownerId: 'at2' })).status, 403)
  assert.equal((await at1('DELETE', `/tasks/${minha.id}`)).status, 204)
  assert.equal((await ges('DELETE', `/tasks/${deOutro.id}`)).status, 204)
  assert.equal((await admB('GET', '/tasks?scope=all')).body.items.length, 0)
  assert.equal((await admB('PATCH', `/tasks/${semDono.id}`, { title: 'x' })).status, 404)
  assert.equal((await adm('POST', '/tasks', { title: 'x', dueAt: '2026-12-12T12:00:00Z', ownerId: 'admB' })).status, 400) // dono de outra empresa
})

test('modelo de mensagem: variáveis {nome}, {empresa}, {responsavel}', () => {
  assert.equal(fillTemplate('Olá, {nome}! {responsavel} — {empresa}', { nome: 'Maria', empresa: 'Loja X', responsavel: 'Ana' }), 'Olá, Maria! Ana — Loja X')
  assert.equal(fillTemplate('Oi {nome} , tudo bem? {responsavel}', { nome: 'Zé', empresa: '', responsavel: '' }), 'Oi Zé, tudo bem?')
})

test('próxima melhor ação: regras, motivo legível, chave estável, rascunho e wa.me; nada é enviado', async () => {
  await wipeEmulator()
  for (const [u, r] of [['adm', 'admin'], ['ges', 'gestor'], ['at1', 'atendente'], ['at2', 'atendente']] as const) await seedUser(u, { 't-a': r }, u === 'adm' ? { displayName: 'Ana Admin' } : {})
  await seedUser('admB', { 't-b': 'admin' })
  await adm('PATCH', '/settings', { branding: { displayName: 'Loja Teste', primaryColor: '#112233' }, defaultStaleDays: 3 })
  clock.set('2026-12-01T15:00:00.000Z')
  const pipe = (await adm('POST', '/pipelines', { name: 'Vendas', stages: [
    { name: 'Novo contato', kind: 'open', messageTemplate: 'Oi {nome}, aqui é {responsavel} da {empresa}.' },
    { name: 'Proposta enviada', kind: 'open', staleDays: 5, messageTemplate: 'Olá {nome}, conseguiu ver a proposta? {responsavel}' },
    { name: 'Ganho', kind: 'won' }, { name: 'Perdido', kind: 'lost' },
  ] })).body
  const [novo, proposta] = pipe.stages
  const maria = (await adm('POST', '/contacts', { name: 'Maria Silva', channel: 'instagram', consent, phone: '11999990000' })).body
  const joao = (await adm('POST', '/contacts', { name: 'João Sem Telefone', channel: 'site', consent })).body
  const parado = (await adm('POST', '/deals', { contactId: maria.id, pipelineId: pipe.id, title: 'Parado', ownerId: 'adm' })).body
  const prop = (await adm('POST', '/deals', { contactId: joao.id, pipelineId: pipe.id, title: 'Com proposta' })).body
  await adm('PATCH', `/deals/${prop.id}/stage`, { stageId: proposta.id })
  const tarefa = (await adm('POST', '/tasks', { title: 'Retornar ligação', dueAt: '2026-12-02T15:00:00.000Z', contactId: maria.id })).body
  const outroEmpresa = (await admB('POST', '/contacts', { name: 'Cliente B', channel: 'site', consent })).body

  // dia 01: nada vencido ainda
  assert.deepEqual((await adm('GET', '/suggestions')).body.items, [])

  clock.set('2026-12-05T15:00:00.000Z') // +4 dias
  let items = (await adm('GET', '/suggestions')).body.items
  const byRule = (r: string) => items.filter((s: { rule: string }) => s.rule === r)
  // negócio parado (padrão 3 dias) com rascunho da etapa e link wa.me
  const stale = byRule('deal_stale').find((s: { dealId: string }) => s.dealId === parado.id)
  assert.ok(stale, 'deal_stale esperado')
  assert.equal(stale.reason, 'Parado há 4 dias em Novo contato')
  assert.equal(stale.messageDraft, 'Oi Maria, aqui é Ana Admin da Loja Teste.')
  assert.equal(stale.whatsappUrl, `https://wa.me/5511999990000?text=${encodeURIComponent(stale.messageDraft)}`)
  assert.equal(stale.contactName, 'Maria Silva')
  assert.match(stale.key, new RegExp(`^deal_stale:${parado.id}:${novo.id}:`))
  // proposta sem retorno (2+ dias sem atividade) — contato sem telefone: sem wa.me
  const pr = byRule('proposal_no_reply')[0]
  assert.equal(pr.dealId, prop.id)
  assert.equal(pr.priority, 1)
  assert.equal(pr.whatsappUrl, undefined)
  assert.equal(pr.messageDraft, 'Olá João, conseguiu ver a proposta?')
  // tarefa atrasada
  assert.equal(byRule('task_overdue')[0].taskId, tarefa.id)
  // contatos novos sem atividade (Maria tem atividade 'tarefa'? não — só criação; João tem 'etapa')
  const semAtividade = byRule('contact_no_activity').map((s: { contactId: string }) => s.contactId)
  assert.ok(semAtividade.includes(maria.id))
  assert.ok(!semAtividade.includes(joao.id)) // mudança de etapa conta como atividade
  // isolamento: empresa B não recebe sugestões da A e vice-versa
  assert.ok(items.every((s: { contactId?: string }) => s.contactId !== outroEmpresa.id))
  const deB = (await admB('GET', '/suggestions')).body.items
  assert.ok(deB.every((s: { contactId?: string }) => s.contactId === outroEmpresa.id))
  assert.equal((await admB('PATCH', `/suggestions/${encodeURIComponent(stale.key)}`, { action: 'dismiss' })).status, 404)

  // chave estável: mesma situação → mesma chave
  const again = (await adm('GET', '/suggestions')).body.items.map((s: { key: string }) => s.key).sort()
  assert.deepEqual(again, items.map((s: { key: string }) => s.key).sort())

  // registrar contato na proposta tira o "sem retorno"
  await adm('POST', `/contacts/${joao.id}/activities`, { type: 'ligacao', text: 'Falou que vai ver' })
  items = (await adm('GET', '/suggestions')).body.items
  assert.equal(byRule('proposal_no_reply').length, 0)

  // adiar: some até a data; depois volta com a MESMA chave
  assert.equal((await adm('PATCH', `/suggestions/${encodeURIComponent(stale.key)}`, { action: 'snooze', until: '2026-12-04T00:00:00Z' })).status, 400) // passado
  assert.equal((await adm('PATCH', `/suggestions/${encodeURIComponent(stale.key)}`, { action: 'snooze', until: '2026-12-06T15:00:00.000Z' })).status, 200)
  assert.ok(!(await adm('GET', '/suggestions')).body.items.some((s: { key: string }) => s.key === stale.key))
  clock.set('2026-12-06T16:00:00.000Z')
  assert.ok((await adm('GET', '/suggestions')).body.items.some((s: { key: string }) => s.key === stale.key))

  // dispensar: some de vez para aquela situação
  const contato = (await adm('GET', '/suggestions')).body.items.find((s: { rule: string; contactId: string }) => s.rule === 'contact_no_activity' && s.contactId === maria.id)
  assert.equal((await adm('PATCH', `/suggestions/${encodeURIComponent(contato.key)}`, { action: 'dismiss', reason: 'Cliente pediu para não ligar' })).status, 200)
  assert.equal((await adm('PATCH', `/suggestions/${encodeURIComponent(contato.key)}`, { action: 'dismiss' })).status, 409)
  assert.ok(!(await adm('GET', '/suggestions')).body.items.some((s: { key: string }) => s.key === contato.key))

  // aceitar: cria tarefa ligada ao negócio, responsável = dono do negócio
  const acc = await adm('PATCH', `/suggestions/${encodeURIComponent(stale.key)}`, { action: 'accept', taskTitle: 'Ligar para a Maria' })
  assert.equal(acc.status, 200)
  assert.equal(acc.body.ok, true)
  assert.equal(acc.body.task.title, 'Ligar para a Maria')
  assert.equal(acc.body.task.dealId, parado.id)
  assert.equal(acc.body.task.contactId, maria.id)
  assert.equal(acc.body.task.ownerId, 'adm')
  assert.equal(acc.body.task.suggestionKey, stale.key)
  assert.equal(acc.body.task.dueAt, new Date(clock.now().getTime() + 3600_000).toISOString())
  assert.equal((await adm('PATCH', `/suggestions/${encodeURIComponent(stale.key)}`, { action: 'accept' })).status, 409)
  assert.ok(!(await adm('GET', '/suggestions')).body.items.some((s: { key: string }) => s.key === stale.key))
  // nova situação (o negócio muda de etapa) → nova chave
  await adm('PATCH', `/deals/${parado.id}/stage`, { stageId: proposta.id })
  assert.equal((await adm('PATCH', '/suggestions/deal_stale:nada:x:1', { action: 'dismiss' })).status, 404)
  assert.equal((await adm('PATCH', `/suggestions/${encodeURIComponent(stale.key)}`, { action: 'xyz' })).status, 400)

  // decisões persistidas em crm_suggestions (com companyId) e auditadas sem o texto livre
  const decs = (await db.collection('crm_suggestions').where('companyId', '==', 't-a').get()).docs.map((d) => d.data())
  assert.deepEqual(decs.map((d) => d.state).sort(), ['accepted', 'dismissed'])
  const audit = await auditText('t-a')
  assert.equal(audit.includes('Cliente pediu para não ligar'), false)
  assert.equal(audit.includes('Ligar para a Maria'), false)
})

test('próxima melhor ação: atendente só recebe sugestões do que é dele ou sem dono', async () => {
  clock.set('2026-12-10T15:00:00.000Z')
  const dele = (await at2('POST', '/contacts', { name: 'Contato do At2', channel: 'site', consent })).body
  const p = (await adm('GET', '/pipelines')).body.items[0]
  const d = (await at2('POST', '/deals', { contactId: dele.id, pipelineId: p.id, title: 'do at2' })).body
  await at2('POST', '/tasks', { title: 'tarefa do at2', dueAt: '2026-12-10T16:00:00Z', contactId: dele.id })
  clock.set('2026-12-20T15:00:00.000Z')
  const at2Items = (await at2('GET', '/suggestions')).body.items
  assert.ok(at2Items.some((s: { dealId?: string }) => s.dealId === d.id))
  const at1Items = (await at1('GET', '/suggestions')).body.items
  assert.ok(at1Items.length > 0) // vê os sem dono
  assert.ok(at1Items.every((s: { dealId?: string; contactId?: string }) => s.dealId !== d.id && s.contactId !== dele.id))
  const key = at2Items.find((s: { dealId?: string }) => s.dealId === d.id).key
  assert.equal((await at1('PATCH', `/suggestions/${encodeURIComponent(key)}`, { action: 'dismiss' })).status, 404)
  const acc = await at2('PATCH', `/suggestions/${encodeURIComponent(key)}`, { action: 'accept', dueAt: '2026-12-21T12:00:00Z' })
  assert.equal(acc.body.task.ownerId, 'at2')
  assert.equal(acc.body.task.dueAt, '2026-12-21T12:00:00.000Z')
})
