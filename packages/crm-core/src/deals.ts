import type { Query } from 'firebase-admin/firestore'
import type { CompanySettings, DealListQuery, DealStatus, Stage } from '@gl12/crm-contract'
import { memberChecker, readCompany, type Ctx } from './context.js'
import { NO_OWNER, assertRole, visibleTo } from './permissions.js'
import { CrmError, notFound, type Actor, type Doc } from './types.js'
import type { TxRepo } from './repo.js'
import { parseDeal, parseStageChange } from './validate.js'

/** Atendente não vê valores quando a empresa assim configurar. */
export const hidesValues = (actor: Actor, settings: Pick<CompanySettings, 'hideValuesFromAtendente'>) =>
  actor.role === 'atendente' && settings.hideValuesFromAtendente

export function presentDeal<T extends Doc>(deal: T, actor: Actor, settings: Pick<CompanySettings, 'hideValuesFromAtendente'>): T {
  if (!hidesValues(actor, settings)) return deal
  const { valueCents: _hidden, ...rest } = deal
  void _hidden
  return rest as T
}

export const DEAL_STATUSES: readonly DealStatus[] = ['open', 'won', 'lost']

export function dealsService(ctx: Ctx) {
  const { repo, actor } = ctx
  const isAtendente = actor.role === 'atendente'
  const members = memberChecker(ctx)
  let settingsP: Promise<CompanySettings> | undefined
  const settings = () => (settingsP ??= readCompany(ctx, actor.companyId).then((c) => c.settings))
  const present = async <T extends Doc>(d: T) => presentDeal(d, actor, await settings())

  async function loadVisible(id: string) {
    const loaded = await repo.load('crm_deals', id)
    if (!visibleTo(actor, loaded.data.ownerId)) throw notFound()
    return loaded
  }
  async function pipelineIn(t: TxRepo, id: string) {
    if (typeof id !== 'string' || !id) throw new CrmError(400, 'Funil inexistente nesta empresa.')
    return (await t.load('crm_pipelines', id).catch(() => { throw new CrmError(400, 'Funil inexistente nesta empresa.') })).data
  }

  async function assertCanSetValue(valueCents: unknown) {
    if (valueCents !== undefined && hidesValues(actor, await settings())) throw new CrmError(403, 'Valores dos negócios estão ocultos para o seu papel.')
  }

  return {
    async create(body: unknown) {
      const input = parseDeal(body, false)
      await assertCanSetValue(input.valueCents)
      const contact = await repo.load('crm_contacts', input.contactId).catch(() => { throw new CrmError(400, 'Contato inexistente nesta empresa.') })
      if (!visibleTo(actor, contact.data.ownerId)) throw new CrmError(400, 'Contato inexistente nesta empresa.')
      const ownerId = isAtendente ? actor.uid : input.ownerId ?? NO_OWNER
      await members.assertOwner(ownerId)
      // Etapa conferida dentro da transação (mesmo motivo de changeStage).
      const deal = await repo.transaction(async (t) => {
        const stages = (await pipelineIn(t, input.pipelineId)).stages as Stage[]
        const stage = input.stageId ? stages.find((s) => s.id === input.stageId) : stages.find((s) => s.kind === 'open')
        if (!stage) throw new CrmError(400, 'Etapa inexistente neste funil.')
        if (stage.kind === 'lost') throw new CrmError(400, 'Um negócio não pode nascer como perdido: crie e mova informando o motivo.')
        const now = ctx.now().toISOString()
        return t.writer().create('crm_deals', {
          contactId: input.contactId,
          pipelineId: input.pipelineId,
          stageId: stage.id,
          status: stage.kind,
          title: input.title,
          ...(input.valueCents !== undefined ? { valueCents: input.valueCents } : {}),
          currency: 'BRL',
          ...(input.productInterest ? { productInterest: input.productInterest } : {}),
          ...(input.expectedCloseDate ? { expectedCloseDate: input.expectedCloseDate } : {}),
          ownerId,
          stageEnteredAt: now,
          contactName: contact.data.name,
          contentSourceId: contact.data.contentSourceId ?? '',
        })
      })
      return present(deal)
    },

    async get(id: string) {
      const { data } = await loadVisible(id)
      return present({ id, ...data })
    },

    async update(id: string, body: unknown) {
      const input = parseDeal(body, true)
      await assertCanSetValue((body as Doc).valueCents)
      const loaded = await loadVisible(id)
      if (isAtendente && input.ownerId !== undefined && input.ownerId !== actor.uid) throw new CrmError(403, 'Atendente só pode assumir o negócio para si.')
      await members.assertOwner(input.ownerId)
      const unset: string[] = []
      if ((body as Doc).valueCents === null) unset.push('valueCents') // null = apagar o valor informado
      if ((body as Doc).expectedCloseDate === '') unset.push('expectedCloseDate')
      const w = repo.writer()
      const after = w.update('crm_deals', loaded, input, { unset })
      await w.commit()
      return present(after)
    },

    /** Muda de etapa: status espelha o tipo da etapa; 'lost' exige motivo; gera atividade 'etapa' + auditoria (mesmo lote). */
    async changeStage(id: string, body: unknown) {
      const { stageId, lostReason } = parseStageChange(body)
      await loadVisible(id) // 404 para quem não vê, antes de abrir a transação
      // Funil lido DENTRO da transação: se alguém remover a etapa ao mesmo tempo, uma das duas operações repete
      // e vê o estado novo (nunca fica negócio numa etapa que não existe mais).
      const after = await repo.transaction(async (t) => {
        const loaded = await t.load('crm_deals', id)
        const deal = loaded.data
        if (!visibleTo(actor, deal.ownerId)) throw notFound()
        const stages = (await pipelineIn(t, deal.pipelineId as string)).stages as Stage[]
        const to = stages.find((s) => s.id === stageId)
        if (!to) throw new CrmError(400, 'Etapa inexistente neste funil.')
        if (to.id === deal.stageId) return { id, ...deal }
        if (to.kind === 'lost' && !lostReason) throw new CrmError(400, 'Informe o motivo da perda (lostReason).')
        const from = stages.find((s) => s.id === deal.stageId)
        const now = ctx.now().toISOString()
        const w = t.writer()
        const updated = w.update('crm_deals', loaded, { stageId: to.id, status: to.kind, stageEnteredAt: now, ...(to.kind === 'lost' ? { lostReason } : {}) }, { unset: to.kind === 'lost' ? [] : ['lostReason'] })
        const text = `Etapa: ${from?.name ?? '—'} → ${to.name}${to.kind === 'lost' ? ` (motivo: ${lostReason})` : ''}`
        w.create('crm_activities', { contactId: deal.contactId, dealId: id, type: 'etapa', text })
        return updated
      })
      return present(after)
    },

    async remove(id: string) {
      assertRole(actor, 'admin')
      const loaded = await repo.load('crm_deals', id)
      const w = repo.writer()
      for (const t of await repo.queryLoaded('crm_tasks', (q) => q.where('dealId', '==', id))) w.remove('crm_tasks', t)
      w.remove('crm_deals', loaded)
      await w.commit()
    },

    /** Só filtros de igualdade (ordem pelo id do documento): não exige índice composto para nenhuma combinação. */
    async list(p: DealListQuery) {
      const limit = Math.min(Math.max(1, p.limit ?? 100), 200)
      if (p.status !== undefined && !DEAL_STATUSES.includes(p.status)) throw new CrmError(400, 'status deve ser open, won ou lost.')
      const rows = await repo.query('crm_deals', (q0) => {
        let q: Query = q0
        if (isAtendente) q = q.where('ownerId', 'in', [actor.uid, NO_OWNER])
        else if (p.ownerId !== undefined) q = q.where('ownerId', '==', p.ownerId)
        if (p.pipelineId) q = q.where('pipelineId', '==', p.pipelineId)
        if (p.stageId) q = q.where('stageId', '==', p.stageId)
        if (p.status) q = q.where('status', '==', p.status)
        if (p.contactId) q = q.where('contactId', '==', p.contactId)
        q = q.orderBy('__name__')
        if (p.after) {
          if (p.after.includes('/') || p.after.length > 200) throw new CrmError(400, 'Cursor inválido.')
          q = q.startAfter(p.after)
        }
        return q.limit(limit + 1)
      })
      const page = rows.slice(0, limit)
      const s = await settings()
      return { items: page.map((d) => presentDeal(d, actor, s)), next: rows.length > limit ? page[page.length - 1].id : null }
    },
  }
}
