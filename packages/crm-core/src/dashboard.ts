import type { Query } from 'firebase-admin/firestore'
import type { Dashboard, Stage } from '@gl12/crm-contract'
import { CHANNELS } from '@gl12/crm-contract'
import { readCompany, type Ctx } from './context.js'
import { hidesValues } from './deals.js'
import { NO_OWNER } from './permissions.js'
import { DAY_MS, businessDayBounds } from './time.js'

/**
 * Painel com números REAIS calculados no banco, sempre escopados pela empresa (e, para o atendente, pelo que
 * é dele ou sem dono). Usa agregações do Firestore (count/sum): os documentos não são baixados, então o custo
 * não cresce com o volume de contatos/negócios — cresce com o número de etapas e de origens de conteúdo.
 * Limites: até 20 funis e 200 origens de conteúdo entram no cálculo.
 */
export async function buildDashboard(ctx: Ctx): Promise<Dashboard> {
  const { repo, actor } = ctx
  const now = ctx.now()
  const nowIso = now.toISOString()
  const { end } = businessDayBounds(now)
  const { settings } = await readCompany(ctx, actor.companyId)
  const hide = hidesValues(actor, settings)
  const owner = (q: Query) => (actor.role === 'atendente' ? q.where('ownerId', 'in', [actor.uid, NO_OWNER]) : q)
  const sumValue = (build: (q: Query) => Query) => (hide ? Promise.resolve(0) : repo.sum('crm_deals', 'valueCents', (q) => build(owner(q))))

  const [pipelines, sources] = await Promise.all([
    repo.query('crm_pipelines', (q) => q.limit(20)),
    repo.query('crm_content_sources', (q) => q.limit(200)),
  ])

  const contactsP = Promise.all([
    repo.count('crm_contacts', owner),
    repo.count('crm_contacts', (q) => owner(q).where('createdAt', '>=', new Date(now.getTime() - 7 * DAY_MS).toISOString())),
    repo.count('crm_contacts', (q) => owner(q).where('createdAt', '>=', new Date(now.getTime() - 30 * DAY_MS).toISOString())),
  ])

  const stageRows = pipelines.flatMap((p) => (p.stages as Stage[]).map((s) => ({ p, s })))
  const dealsByStageP = Promise.all(stageRows.map(async ({ p, s }) => {
    const inStage = (q: Query) => q.where('pipelineId', '==', p.id).where('stageId', '==', s.id)
    const [count, valueCents] = await Promise.all([repo.count('crm_deals', (q) => inStage(owner(q))), sumValue(inStage)])
    return { pipelineId: p.id, stageId: s.id, stageName: s.name, kind: s.kind, count, valueCents }
  }))
  const staleP = Promise.all(stageRows.filter(({ s }) => s.kind === 'open').map(({ p, s }) => {
    const cutoff = new Date(now.getTime() - (s.staleDays ?? settings.defaultStaleDays) * DAY_MS).toISOString()
    return repo.count('crm_deals', (q) => owner(q).where('pipelineId', '==', p.id).where('stageId', '==', s.id).where('stageEnteredAt', '<', cutoff))
  }))
  const tasksP = Promise.all([
    repo.count('crm_tasks', (q) => owner(q).where('status', '==', 'open').where('dueAt', '<', nowIso)),
    repo.count('crm_tasks', (q) => owner(q).where('status', '==', 'open').where('dueAt', '>=', nowIso).where('dueAt', '<', end.toISOString())),
  ])
  const sourceRows = [{ id: '', name: 'Sem origem' }, ...sources.map((s) => ({ id: s.id, name: String(s.name) }))]
  const bySourceP = Promise.all(sourceRows.map(async (src) => {
    const wonFrom = (q: Query) => q.where('status', '==', 'won').where('contentSourceId', '==', src.id)
    const [contacts, wonDeals, wonValueCents] = await Promise.all([
      repo.count('crm_contacts', (q) => owner(q).where('contentSourceId', '==', src.id)),
      repo.count('crm_deals', (q) => wonFrom(owner(q))),
      sumValue(wonFrom),
    ])
    return { contentSourceId: src.id, name: src.name, contacts, wonDeals, wonValueCents }
  }))
  const byChannelP = Promise.all(CHANNELS.map(async (channel) => ({ channel, contacts: await repo.count('crm_contacts', (q) => owner(q).where('channel', '==', channel)) })))

  const [[total, last7d, last30d], dealsByStage, stale, [overdue, today], bySource, byChannel] = await Promise.all([contactsP, dealsByStageP, staleP, tasksP, bySourceP, byChannelP])
  return {
    contacts: { total, last7d, last30d },
    dealsByStage,
    staleDeals: stale.reduce((a, b) => a + b, 0),
    tasks: { overdue, today },
    bySource,
    byChannel,
    generatedAt: nowIso,
    ...(hide ? { valuesHidden: true } : {}),
  }
}
