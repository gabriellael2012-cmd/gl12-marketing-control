// Funis de docs/crm-funis/ (aprovados pelo dono em 17/12/2026) aplicados como funis padrão da edição PRIVADA.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { before, test } from 'node:test'
import { PRIVATE_COMPANIES, PRIVATE_LOST_REASONS, PRIVATE_PIPELINE_SUGGESTIONS } from './editions.js'
import { PRIVATE_FUNNEL_PROPOSALS } from './funis-privados.js'
import { seedPrivateCompanies } from './platform.js'
import { isProposalStage } from './suggestions.js'
import { normalizeText, parsePipeline, parseSettingsPatch } from './validate.js'
import { db, installIndexGuard, seedUser, startTestServer, testClock, wipeEmulator } from './test/helpers.js'

installIndexGuard()
const docsDir = new URL('../../../docs/crm-funis/', import.meta.url)
const consent = { given: true, text: 'Teste' }

/** Lê o único bloco ```json no fim de docs/crm-funis/<empresa>.md. */
function jsonFromDoc(companyId: string): unknown {
  const md = readFileSync(new URL(`${companyId}.md`, docsDir), 'utf8')
  const blocks = [...md.matchAll(/```json\n([\s\S]*?)```/g)]
  assert.equal(blocks.length, 1, `${companyId}.md deve ter exatamente um bloco json`)
  return JSON.parse(blocks[0][1])
}

test('os JSONs de docs/crm-funis carregam, são iguais aos do código e passam no validador de funil e de configurações', () => {
  assert.deepEqual(Object.keys(PRIVATE_FUNNEL_PROPOSALS).sort(), Object.keys(PRIVATE_COMPANIES).sort())
  for (const companyId of Object.keys(PRIVATE_COMPANIES)) {
    const doc = jsonFromDoc(companyId) as { pipelineName: string; stages: unknown[]; lostReasons: string[] }
    assert.deepEqual(PRIVATE_FUNNEL_PROPOSALS[companyId], doc, `${companyId}: funis-privados.ts difere do .md`)
    const parsed = parsePipeline({ name: doc.pipelineName, stages: doc.stages })
    assert.deepEqual(parsed.stages, doc.stages, `${companyId}: o validador alterou alguma etapa`)
    assert.deepEqual(parsed.stages, PRIVATE_PIPELINE_SUGGESTIONS[companyId].stages)
    assert.deepEqual(parseSettingsPatch({ lostReasons: doc.lostReasons }).lostReasons, doc.lostReasons)
    assert.deepEqual(PRIVATE_LOST_REASONS[companyId], doc.lostReasons)
    // exatamente uma etapa de proposta/orçamento por funil (a regra "proposta sem retorno" depende do nome)
    assert.equal(doc.stages.filter((s) => isProposalStage(s as never)).length, 1, companyId)
  }
})

test('regra "proposta sem retorno" reconhece "Proposta enviada" e "Orçamento enviado" (com e sem acento)', () => {
  for (const name of ['Proposta enviada', 'Orçamento enviado', 'ORCAMENTO enviado', 'Proposta']) assert.ok(isProposalStage({ name } as never), name)
  for (const name of ['Novo contato', 'Em atendimento', 'Negociação', 'Fechando o pedido']) assert.ok(!isProposalStage({ name } as never), name)
  const stageNames = Object.values(PRIVATE_FUNNEL_PROPOSALS).flatMap((f) => f.stages.map((s) => normalizeText(s.name)))
  assert.ok(stageNames.includes('proposta enviada'))
  assert.ok(stageNames.includes('orcamento enviado'))
})

const clock = testClock('2026-12-17T12:00:00.000Z')
let priv: Awaited<ReturnType<typeof startTestServer>>

before(async () => {
  await wipeEmulator()
  await seedUser('dono', { 'gl12-studios': 'admin', 'gl12-consulting': 'admin', surgilar: 'admin' })
  priv = await startTestServer({ edition: 'privado', now: clock.now })
})

test('seed grava o funil aprovado (suggested=false) e os motivos de perda nas configurações de cada empresa', async () => {
  const report = await seedPrivateCompanies(db, { now: clock.now() })
  assert.ok(report.every((r) => r.created.includes('funil') && r.created.includes('configurações')))
  for (const [companyId, f] of Object.entries(PRIVATE_FUNNEL_PROPOSALS)) {
    const as = priv.as('dono', companyId)
    const pipes = (await as('GET', '/pipelines')).body.items
    assert.equal(pipes.length, 1)
    assert.equal(pipes[0].suggested, false)
    assert.equal(pipes[0].name, f.pipelineName)
    assert.deepEqual(pipes[0].stages.map(({ id: _id, ...s }: { id: string }) => s), f.stages)
    assert.deepEqual((await as('GET', '/settings')).body.lostReasons, f.lostReasons)
  }
})

test('proposta sem retorno dispara em "Proposta enviada" (Studios) e "Orçamento enviado" (SurgiLar)', async () => {
  const cases = [['gl12-studios', 'Proposta enviada'], ['surgilar', 'Orçamento enviado'], ['gl12-consulting', 'Proposta enviada']] as const
  const deals: Record<string, string> = {}
  for (const [companyId, stageName] of cases) {
    const as = priv.as('dono', companyId)
    const pipe = (await as('GET', '/pipelines')).body.items[0]
    const stage = pipe.stages.find((s: { name: string }) => s.name === stageName)
    assert.ok(stage, `${companyId}: etapa ${stageName}`)
    const c = (await as('POST', '/contacts', { name: 'Pessoa Teste', channel: 'site', consent })).body
    const d = (await as('POST', '/deals', { contactId: c.id, pipelineId: pipe.id, title: 'Negócio teste' })).body
    assert.equal((await as('PATCH', `/deals/${d.id}/stage`, { stageId: stage.id })).status, 200)
    deals[companyId] = d.id
  }
  clock.set('2026-12-19T13:00:00.000Z') // +2 dias sem contato registrado
  for (const [companyId, stageName] of cases) {
    const items = (await priv.as('dono', companyId)('GET', '/suggestions')).body.items
    const pr = items.find((s: { rule: string; dealId?: string }) => s.rule === 'proposal_no_reply' && s.dealId === deals[companyId])
    assert.ok(pr, `${companyId}: proposal_no_reply esperado`)
    assert.match(pr.reason, new RegExp(stageName))
    assert.ok(pr.messageDraft && !pr.messageDraft.includes('{'), 'rascunho preenchido')
  }
})

test('seed não sobrescreve: rodar de novo não muda nada; reaplicar só troca sugestão antiga sem negócio, nunca funil aprovado/editado', async () => {
  // Consulting: dono editou o funil no app. Surgilar e Studios têm negócios (teste anterior).
  const cons = priv.as('dono', 'gl12-consulting')
  const consPipe = (await cons('GET', '/pipelines')).body.items[0]
  const edited = (await cons('PUT', `/pipelines/${consPipe.id}`, { name: 'Meu funil', stages: consPipe.stages })).body
  assert.equal(edited.suggested, false)
  await cons('PATCH', '/settings', { lostReasons: ['Motivo do dono'] })

  const again = await seedPrivateCompanies(db, { now: clock.now() })
  assert.ok(again.every((r) => r.created.length === 0 && r.updated.length === 0))
  assert.equal((await cons('GET', '/pipelines')).body.items[0].name, 'Meu funil')

  // Studios: simula um banco semeado antes da aprovação (funil antigo ainda sugerido, sem negócio, motivos vazios)
  await db.collection('crm_deals').where('companyId', '==', 'gl12-studios').get().then((s) => Promise.all(s.docs.map((d) => d.ref.delete())))
  const studioPipe = (await db.collection('crm_pipelines').where('companyId', '==', 'gl12-studios').get()).docs[0]
  await studioPipe.ref.update({ name: 'Funil antigo', stages: [{ id: 'a', name: 'A', kind: 'open' }, { id: 'g', name: 'G', kind: 'won' }, { id: 'p', name: 'P', kind: 'lost' }], suggested: true })
  await db.collection('crm_settings').doc('gl12-studios').update({ lostReasons: [] })
  // SurgiLar: sugestão antiga, mas já com negócio → não pode ser trocada
  const surgiPipe = (await db.collection('crm_pipelines').where('companyId', '==', 'surgilar').get()).docs[0]
  await surgiPipe.ref.update({ suggested: true })

  const re = Object.fromEntries((await seedPrivateCompanies(db, { now: clock.now(), reapplySuggested: true })).map((r) => [r.companyId, r]))
  assert.deepEqual(re['gl12-studios'].updated.sort(), ['funil', 'motivos de perda'])
  assert.deepEqual(re['gl12-consulting'].updated, [])
  assert.deepEqual(re['gl12-consulting'].kept.sort(), ['funil (aprovado ou editado no app)', 'motivos de perda (já preenchidos)'])
  assert.deepEqual(re.surgilar.updated, [])
  assert.ok(re.surgilar.kept.includes('funil antigo (já tem negócios)'))

  const st = priv.as('dono', 'gl12-studios')
  const p = (await st('GET', '/pipelines')).body.items[0]
  assert.equal(p.id, studioPipe.id)
  assert.equal(p.suggested, false)
  assert.deepEqual(p.stages.map((s: { name: string }) => s.name), PRIVATE_FUNNEL_PROPOSALS['gl12-studios'].stages.map((s) => s.name))
  assert.deepEqual((await st('GET', '/settings')).body.lostReasons, PRIVATE_LOST_REASONS['gl12-studios'])
  assert.equal((await cons('GET', '/pipelines')).body.items[0].name, 'Meu funil')
  assert.deepEqual((await cons('GET', '/settings')).body.lostReasons, ['Motivo do dono'])
  // depois de reaplicado (agora aprovado), uma nova reaplicação não mexe mais
  const third = Object.fromEntries((await seedPrivateCompanies(db, { now: clock.now(), reapplySuggested: true })).map((r) => [r.companyId, r]))
  assert.deepEqual(third['gl12-studios'].updated, [])
})
