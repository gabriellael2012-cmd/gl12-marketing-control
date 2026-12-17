import type { Query } from 'firebase-admin/firestore'
import type { TaskScope } from '@gl12/crm-contract'
import { memberChecker, type Ctx } from './context.js'
import { NO_OWNER, can, visibleTo } from './permissions.js'
import { businessDayBounds } from './time.js'
import { CrmError, notFound, type Doc, type WithId } from './types.js'
import { parseTask } from './validate.js'

export const TASK_SCOPES: readonly TaskScope[] = ['today', 'overdue', 'upcoming', 'done', 'all']
const MAX_LIST = 200

export type TaskListParams = { scope?: string; ownerId?: string; contactId?: string; dealId?: string }

/**
 * Escopos (fuso America/Sao_Paulo para "hoje"):
 *  - overdue:  abertas com vencimento ANTES de agora;
 *  - today:    abertas que ainda vencem hoje (de agora até 00:00 de amanhã);
 *  - upcoming: abertas que vencem de amanhã em diante;
 *  - done:     concluídas (mais recentes primeiro);
 *  - all:      todas (vencimento mais recente primeiro).
 * Uma tarefa nunca aparece em dois escopos ao mesmo tempo (exceto 'all').
 */
export function inScope(t: Doc, scope: TaskScope, now: Date): boolean {
  const { end } = businessDayBounds(now)
  const due = String(t.dueAt)
  const n = now.toISOString()
  switch (scope) {
    case 'overdue': return t.status === 'open' && due < n
    case 'today': return t.status === 'open' && due >= n && due < end.toISOString()
    case 'upcoming': return t.status === 'open' && due >= end.toISOString()
    case 'done': return t.status === 'done'
    case 'all': return true
  }
}

export function tasksService(ctx: Ctx) {
  const { repo, actor } = ctx
  const isAtendente = actor.role === 'atendente'
  const members = memberChecker(ctx)

  async function loadVisible(id: string) {
    const loaded = await repo.load('crm_tasks', id)
    if (!visibleTo(actor, loaded.data.ownerId)) throw notFound()
    return loaded
  }
  /** Vínculo com contato/negócio: precisa existir na empresa e ser visível para quem cria. */
  async function checkLinks(contactId?: string, dealId?: string) {
    let resolvedContact = contactId || undefined
    if (dealId) {
      const d = await repo.load('crm_deals', dealId).catch(() => { throw new CrmError(400, 'Negócio inexistente nesta empresa.') })
      if (!visibleTo(actor, d.data.ownerId)) throw new CrmError(400, 'Negócio inexistente nesta empresa.')
      if (resolvedContact && d.data.contactId !== resolvedContact) throw new CrmError(400, 'Este negócio não é deste contato.')
      resolvedContact = d.data.contactId as string
    }
    if (resolvedContact) {
      const c = await repo.load('crm_contacts', resolvedContact).catch(() => { throw new CrmError(400, 'Contato inexistente nesta empresa.') })
      if (!visibleTo(actor, c.data.ownerId)) throw new CrmError(400, 'Contato inexistente nesta empresa.')
    }
    return resolvedContact
  }

  return {
    async list(p: TaskListParams): Promise<WithId[]> {
      const scope = (p.scope ?? 'all') as TaskScope
      if (!TASK_SCOPES.includes(scope)) throw new CrmError(400, `scope deve ser: ${TASK_SCOPES.join(', ')}.`)
      const now = ctx.now()
      const nowIso = now.toISOString()
      const { end } = businessDayBounds(now)
      const owner = (q: Query) => {
        if (isAtendente) return q.where('ownerId', 'in', [actor.uid, NO_OWNER])
        if (p.ownerId !== undefined) return q.where('ownerId', '==', p.ownerId)
        return q
      }
      // Tarefas de um contato/negócio: só igualdade (sem índice composto) e o escopo é aplicado em memória.
      if (p.contactId || p.dealId) {
        const rows = await repo.query('crm_tasks', (q0) => {
          let q = owner(q0)
          if (p.contactId) q = q.where('contactId', '==', p.contactId)
          if (p.dealId) q = q.where('dealId', '==', p.dealId)
          return q.limit(500)
        })
        return rows.filter((t) => inScope(t, scope, now)).sort((a, b) => String(a.dueAt).localeCompare(String(b.dueAt))).slice(0, MAX_LIST)
      }
      return repo.query('crm_tasks', (q0) => {
        const q = owner(q0)
        switch (scope) {
          case 'overdue': return q.where('status', '==', 'open').where('dueAt', '<', nowIso).orderBy('dueAt').limit(MAX_LIST)
          case 'today': return q.where('status', '==', 'open').where('dueAt', '>=', nowIso).where('dueAt', '<', end.toISOString()).orderBy('dueAt').limit(MAX_LIST)
          case 'upcoming': return q.where('status', '==', 'open').where('dueAt', '>=', end.toISOString()).orderBy('dueAt').limit(MAX_LIST)
          case 'done': return q.where('status', '==', 'done').orderBy('doneAt', 'desc').limit(MAX_LIST)
          default: return q.orderBy('dueAt', 'desc').limit(MAX_LIST)
        }
      })
    },

    async create(body: unknown, extra: { suggestionKey?: string } = {}): Promise<WithId> {
      const input = parseTask(body, false)
      // Atendente só cria tarefa para si; admin/gestor escolhem (padrão: quem criou).
      const ownerId = isAtendente ? actor.uid : input.ownerId ?? actor.uid
      await members.assertOwner(ownerId)
      const contactId = await checkLinks(input.contactId, input.dealId)
      return repo.create('crm_tasks', {
        title: input.title,
        dueAt: input.dueAt,
        status: 'open',
        ownerId,
        ...(contactId ? { contactId } : {}),
        ...(input.dealId ? { dealId: input.dealId } : {}),
        ...(extra.suggestionKey ? { suggestionKey: extra.suggestionKey } : {}),
      })
    },

    /** Concluir gera atividade 'tarefa' no contato (se houver); reabrir apaga `doneAt`. */
    async update(id: string, body: unknown): Promise<WithId> {
      const input = parseTask(body, true)
      const loaded = await loadVisible(id)
      const t = loaded.data
      if (isAtendente && input.ownerId !== undefined && input.ownerId !== actor.uid) throw new CrmError(403, 'Atendente só pode assumir a tarefa para si.')
      await members.assertOwner(input.ownerId)
      const links: Doc = {}
      const unset: string[] = []
      if (input.contactId !== undefined || input.dealId !== undefined) {
        const contactId = input.contactId !== undefined ? input.contactId : (t.contactId as string | undefined)
        const dealId = input.dealId !== undefined ? input.dealId : (t.dealId as string | undefined)
        const resolved = await checkLinks(contactId, dealId)
        if (resolved) links.contactId = resolved
        else unset.push('contactId')
        if (dealId) links.dealId = dealId
        else unset.push('dealId')
      }
      const patch: Doc = { ...input, ...links }
      delete patch.status
      const now = ctx.now().toISOString()
      let completed = false
      if (input.status && input.status !== t.status) {
        patch.status = input.status
        if (input.status === 'done') { patch.doneAt = now; completed = true }
        else unset.push('doneAt')
      }
      const w = repo.writer()
      const after = w.update('crm_tasks', loaded, patch, { unset })
      const contactId = after.contactId as string | undefined
      if (completed && contactId)
        w.create('crm_activities', { contactId, ...(after.dealId ? { dealId: after.dealId } : {}), type: 'tarefa', text: `Tarefa concluída: ${after.title}` })
      await w.commit()
      return after
    },

    /** Admin/gestor apagam qualquer tarefa; atendente só a própria. */
    async remove(id: string) {
      const loaded = await loadVisible(id)
      const isOwner = loaded.data.ownerId === actor.uid
      if (!can(actor.role, 'crm_tasks', 'delete') && !isOwner) throw new CrmError(403, 'Sem permissão para esta ação.')
      const w = repo.writer()
      w.remove('crm_tasks', loaded, { ownerOverride: isOwner })
      await w.commit()
    },
  }
}
