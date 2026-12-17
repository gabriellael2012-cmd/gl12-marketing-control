import { createHash } from 'node:crypto'
import type { Query } from 'firebase-admin/firestore'
import type { Stage, Suggestion, SuggestionRule } from '@gl12/crm-contract'
import { memberChecker, readCompany, type Ctx } from './context.js'
import { NO_OWNER } from './permissions.js'
import { DAY_MS } from './time.js'
import { CrmError, USERS_COLLECTION, type Doc, type WithId } from './types.js'
import { normalizeText, parseSuggestionDecision } from './validate.js'

/**
 * Próxima melhor ação v1 — REGRAS transparentes, sem IA e sem enviar dados para fora.
 *  - deal_stale:          negócio aberto parado na etapa há mais que `staleDays` da etapa (ou o padrão da empresa).
 *  - proposal_no_reply:   negócio numa etapa de proposta/orçamento (nome contém "proposta" ou "orçamento")
 *                         há 2+ dias sem nenhuma atividade registrada no contato desde que entrou na etapa.
 *  - task_overdue:        tarefa aberta com vencimento já passado.
 *  - contact_no_activity: contato criado há 2 a 30 dias sem nenhuma atividade registrada.
 * A chave é estável por situação (mesma situação → mesma chave). Decisões (aceitar/adiar/dispensar) ficam em
 * crm_suggestions. O rascunho de mensagem e o link wa.me só ajudam a pessoa: NADA é enviado pelo sistema.
 */
export const PROPOSAL_DAYS = 2
export const NEW_CONTACT_MIN_DAYS = 2
export const NEW_CONTACT_MAX_DAYS = 30
const PER_QUERY = 50
const MAX_RETURNED = 100

const b36 = (isoDate: unknown) => Date.parse(String(isoDate)).toString(36)
const daysSince = (now: Date, isoDate: unknown) => Math.max(0, Math.floor((now.getTime() - Date.parse(String(isoDate))) / DAY_MS))
const plural = (n: number) => `${n} dia${n === 1 ? '' : 's'}`
export const isProposalStage = (s: Stage) => /proposta|orcamento/.test(normalizeText(s.name))
const fmtDay = (iso: string) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso))

export const suggestionDocId = (companyId: string, key: string) => createHash('sha256').update(`${companyId}\n${key}`).digest('hex')

/** Preenche o modelo da etapa. Variáveis: {nome} (primeiro nome do contato), {empresa} (nome da empresa), {responsavel}. */
export function fillTemplate(tpl: string, v: { nome: string; empresa: string; responsavel: string }): string {
  return tpl
    .replace(/\{nome\}/g, v.nome)
    .replace(/\{empresa\}/g, v.empresa)
    .replace(/\{responsavel\}/g, v.responsavel)
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([,.!?])/g, '$1')
    .trim()
}
export const waLink = (phone: string, text?: string) => `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ''}`

type Candidate = Suggestion & { ownerId?: string }

export function suggestionsService(ctx: Ctx) {
  const { repo, actor, db } = ctx
  const isAtendente = actor.role === 'atendente'
  const owner = (q: Query) => (isAtendente ? q.where('ownerId', 'in', [actor.uid, NO_OWNER]) : q)

  async function compute(): Promise<Candidate[]> {
    const now = ctx.now()
    const nowIso = now.toISOString()
    const { settings } = await readCompany(ctx, actor.companyId)
    const out: Candidate[] = []

    // --- negócios parados / proposta sem retorno
    const pipelines = await repo.query('crm_pipelines', (q) => q.limit(20))
    const stalled: Array<{ deal: WithId; stage: Stage; proposal: boolean; staleDays: number }> = []
    await Promise.all(pipelines.flatMap((p) => (p.stages as Stage[]).filter((s) => s.kind === 'open').map(async (stage) => {
      const staleDays = stage.staleDays ?? settings.defaultStaleDays
      const proposal = isProposalStage(stage)
      const threshold = proposal ? Math.min(PROPOSAL_DAYS, staleDays) : staleDays
      const cutoff = new Date(now.getTime() - threshold * DAY_MS).toISOString()
      const deals = await repo.query('crm_deals', (q) => owner(q).where('pipelineId', '==', p.id).where('stageId', '==', stage.id).where('stageEnteredAt', '<', cutoff).orderBy('stageEnteredAt').limit(PER_QUERY))
      for (const deal of deals) stalled.push({ deal, stage, proposal, staleDays })
    })))

    // --- tarefas atrasadas
    const overdue = await repo.query('crm_tasks', (q) => owner(q).where('status', '==', 'open').where('dueAt', '<', nowIso).orderBy('dueAt').limit(PER_QUERY))

    // --- contatos novos sem atividade
    const newContacts = await repo.query('crm_contacts', (q) => owner(q)
      .where('createdAt', '>=', new Date(now.getTime() - NEW_CONTACT_MAX_DAYS * DAY_MS).toISOString())
      .where('createdAt', '<=', new Date(now.getTime() - NEW_CONTACT_MIN_DAYS * DAY_MS).toISOString())
      .orderBy('createdAt').limit(PER_QUERY * 2))

    // contatos e responsáveis referenciados (leitura em lote, conferindo a empresa)
    const contactIds = new Set<string>([...stalled.map((s) => s.deal.contactId as string), ...overdue.map((t) => t.contactId as string).filter(Boolean)])
    const contacts = new Map<string, Doc>(newContacts.map((c) => [c.id, c]))
    const missing = [...contactIds].filter((id) => id && !contacts.has(id))
    if (missing.length) for (const s of await db.getAll(...missing.map((id) => db.collection('crm_contacts').doc(id)))) {
      const d = s.data()
      if (s.exists && d?.companyId === actor.companyId) contacts.set(s.id, d)
    }
    const ownerIds = new Set<string>(stalled.map((s) => s.deal.ownerId as string).filter(Boolean))
    const ownerNames = new Map<string, string>()
    if (ownerIds.size) for (const s of await db.getAll(...[...ownerIds].map((id) => db.collection(USERS_COLLECTION).doc(id)))) {
      const n = s.data()?.displayName
      ownerNames.set(s.id, typeof n === 'string' ? n : '')
    }
    const lastManualActivityAfter = async (contactId: string, sinceIso: string) => {
      const acts = await repo.query('crm_activities', (q) => q.where('contactId', '==', contactId).orderBy('createdAt', 'desc').limit(10))
      return acts.some((a) => a.type !== 'etapa' && String(a.createdAt) > sinceIso)
    }
    const hasAnyActivity = async (contactId: string) =>
      (await repo.query('crm_activities', (q) => q.where('contactId', '==', contactId).orderBy('createdAt', 'desc').limit(1))).length > 0

    const contactBits = (contactId: string | undefined, draft?: string) => {
      const c = contactId ? contacts.get(contactId) : undefined
      if (!c) return {}
      const phone = typeof c.phone === 'string' ? c.phone : ''
      return {
        contactId,
        contactName: String(c.name ?? ''),
        ...(draft ? { messageDraft: draft } : {}),
        ...(phone ? { whatsappUrl: waLink(phone, draft) } : {}),
      }
    }
    const draftFor = (stage: Stage, contactId: string, ownerId: string) => {
      const c = contacts.get(contactId)
      if (!stage.messageTemplate || !c) return undefined
      return fillTemplate(stage.messageTemplate, {
        nome: String(c.name ?? '').split(/\s+/)[0] ?? '',
        empresa: settings.branding.displayName,
        responsavel: ownerNames.get(ownerId) ?? '',
      })
    }

    await Promise.all(stalled.map(async ({ deal, stage, proposal, staleDays }) => {
      const contactId = deal.contactId as string
      const entered = String(deal.stageEnteredAt)
      const days = daysSince(now, entered)
      const draft = draftFor(stage, contactId, String(deal.ownerId ?? ''))
      const base = { dealId: deal.id, ownerId: deal.ownerId as string, ...contactBits(contactId, draft) }
      if (proposal && !(await lastManualActivityAfter(contactId, entered))) {
        out.push({
          key: `proposal_no_reply:${deal.id}:${stage.id}:${b36(entered)}`,
          rule: 'proposal_no_reply',
          reason: `Proposta em "${stage.name}" há ${plural(days)} sem retorno registrado`,
          action: 'Mandar um lembrete da proposta',
          priority: 1,
          createdFor: new Date(Date.parse(entered) + PROPOSAL_DAYS * DAY_MS).toISOString(),
          ...base,
        })
        return
      }
      if (days < staleDays) return // etapa de proposta com atividade recente: ainda não está parado
      out.push({
        key: `deal_stale:${deal.id}:${stage.id}:${b36(entered)}`,
        rule: 'deal_stale',
        reason: `Parado há ${plural(days)} em ${stage.name}`,
        action: 'Retomar o contato e definir o próximo passo',
        priority: 2,
        createdFor: new Date(Date.parse(entered) + staleDays * DAY_MS).toISOString(),
        ...base,
      })
    }))

    for (const t of overdue) {
      out.push({
        key: `task_overdue:${t.id}:${b36(t.dueAt)}`,
        rule: 'task_overdue',
        reason: `Tarefa "${t.title}" venceu em ${fmtDay(String(t.dueAt))}`,
        action: 'Concluir ou reagendar a tarefa',
        priority: 1,
        createdFor: String(t.dueAt),
        taskId: t.id,
        ownerId: t.ownerId as string,
        ...(t.dealId ? { dealId: t.dealId as string } : {}),
        ...contactBits(t.contactId as string | undefined),
      })
    }

    await Promise.all(newContacts.map(async (c) => {
      if (await hasAnyActivity(c.id)) return
      out.push({
        key: `contact_no_activity:${c.id}`,
        rule: 'contact_no_activity',
        reason: `Contato novo sem nenhuma atividade há ${plural(daysSince(now, c.createdAt))}`,
        action: 'Fazer o primeiro contato',
        priority: 2,
        createdFor: new Date(Date.parse(String(c.createdAt)) + NEW_CONTACT_MIN_DAYS * DAY_MS).toISOString(),
        ownerId: c.ownerId as string,
        ...contactBits(c.id),
      })
    }))
    return out
  }

  async function decisions(keys: string[]) {
    const map = new Map<string, Doc>()
    for (let i = 0; i < keys.length; i += 100) {
      const chunk = keys.slice(i, i + 100)
      if (!chunk.length) continue
      const snaps = await db.getAll(...chunk.map((k) => db.collection('crm_suggestions').doc(suggestionDocId(actor.companyId, k))))
      snaps.forEach((s, j) => { const d = s.data(); if (s.exists && d?.companyId === actor.companyId) map.set(chunk[j], d) })
    }
    return map
  }
  const isHidden = (d: Doc | undefined, nowIso: string) =>
    !!d && (d.state === 'accepted' || d.state === 'dismissed' || (d.state === 'snoozed' && String(d.until) > nowIso))

  const strip = ({ ownerId: _o, ...s }: Candidate): Suggestion => { void _o; return s }

  return {
    async list(): Promise<Suggestion[]> {
      const all = await compute()
      const dec = await decisions(all.map((s) => s.key))
      const nowIso = ctx.now().toISOString()
      return all
        .filter((s) => !isHidden(dec.get(s.key), nowIso))
        .sort((a, b) => a.priority - b.priority || a.createdFor.localeCompare(b.createdFor) || a.key.localeCompare(b.key))
        .slice(0, MAX_RETURNED)
        .map(strip)
    },

    /** Aceitar cria a tarefa (mesmo lote da decisão); adiar esconde até `until`; dispensar esconde de vez. */
    async decide(key: string, body: unknown): Promise<{ ok: true; task?: WithId }> {
      if (typeof key !== 'string' || key.length > 300 || !/^[a-z_]+:[A-Za-z0-9_:-]+$/.test(key)) throw new CrmError(404, 'Sugestão não encontrada.')
      const now = ctx.now()
      const decision = parseSuggestionDecision(body, now)
      const s = (await compute()).find((c) => c.key === key)
      if (!s) throw new CrmError(404, 'Sugestão não encontrada (a situação pode já ter mudado).')
      const id = suggestionDocId(actor.companyId, key)
      const existing = await repo.load('crm_suggestions', id).catch(() => null)
      if (existing && (existing.data.state === 'accepted' || existing.data.state === 'dismissed')) throw new CrmError(409, 'Esta sugestão já foi resolvida.')

      const w = repo.writer()
      let task: WithId | undefined
      const record: Doc = { key, rule: s.rule as SuggestionRule, decidedBy: actor.uid, decidedAt: now.toISOString(), ...(s.dealId ? { dealId: s.dealId } : {}), ...(s.contactId ? { contactId: s.contactId } : {}) }
      if (decision.action === 'accept') {
        const members = memberChecker(ctx)
        let ownerId = actor.uid
        if (!isAtendente && s.ownerId && s.ownerId !== NO_OWNER && (await members.isMember(s.ownerId))) ownerId = s.ownerId
        task = w.create('crm_tasks', {
          title: decision.taskTitle ?? s.action,
          dueAt: decision.dueAt ?? new Date(now.getTime() + 60 * 60 * 1000).toISOString(),
          status: 'open',
          ownerId,
          ...(s.contactId ? { contactId: s.contactId } : {}),
          ...(s.dealId ? { dealId: s.dealId } : {}),
          suggestionKey: key,
        })
        Object.assign(record, { state: 'accepted', taskId: task.id })
      } else if (decision.action === 'snooze') {
        Object.assign(record, { state: 'snoozed', until: decision.until })
      } else {
        Object.assign(record, { state: 'dismissed', ...(decision.reason ? { reason: decision.reason } : {}) })
      }
      if (existing) w.update('crm_suggestions', existing, record, { unset: decision.action === 'snooze' ? [] : ['until'] })
      else w.create('crm_suggestions', record, { id })
      await w.commit()
      return task ? { ok: true, task } : { ok: true }
    },
  }
}
