import type { Query } from 'firebase-admin/firestore'
import type { ContactExport, ContactListQuery } from '@gl12/crm-contract'
import { memberChecker, readCompany, type Ctx } from './context.js'
import { assertRole, NO_OWNER, visibleTo } from './permissions.js'
import { CrmError, notFound, type WithId } from './types.js'
import { normalizeInstagram, normalizePhone, normalizeText, parseActivity, parseContact, type ParsedContact } from './validate.js'
import { presentDeal } from './deals.js'

const DUP_LABEL = { phone: 'telefone', email: 'e-mail', instagram: 'Instagram' } as const

/**
 * Lista de contatos SEM depender de junção de índices do Firestore: a consulta usa no máximo UM filtro de
 * igualdade (o mais seletivo) + o prefixo do nome + ordem por nome — sempre coberto por um índice composto exato
 * (companyId, campo, searchName) de firestore.indexes.json. Os outros filtros são aplicados aqui, em memória,
 * lendo em lotes até CONTACT_SCAN.max contatos por página (teto de custo; o cursor continua de onde parou).
 * O teste indices.test.ts monta TODAS as combinações de filtros e confere índice e resultado.
 */
export const CONTACT_SCAN = { batch: 200, max: 1000 }

type IndexedFilter = { field: string; op: '==' | 'in' | 'array-contains'; value: unknown }
export type ContactListPlan = { indexed?: IndexedFilter; prefix?: string; memory: Array<(d: WithId) => boolean> }

export function contactListPlan(p: ContactListQuery, atendenteUid: string | null): ContactListPlan {
  const cands: Array<IndexedFilter & { test: (d: WithId) => boolean }> = []
  let prefix: string | undefined
  const s = (p.q ?? '').trim()
  // Atendente: o filtro "meus ou sem dono" vai SEMPRE na consulta (a regra do Firestore da edição sem servidor só
  // libera a lista com ele); os outros filtros do atendente ficam em memória.
  if (atendenteUid !== null) { const v = [atendenteUid, NO_OWNER]; cands.push({ field: 'ownerId', op: 'in', value: v, test: (d) => v.includes(d.ownerId as string) }) }
  // ordem = prioridade (mais seletivo primeiro)
  if (s) {
    if (/^[\d\s()+-]{8,}$/.test(s)) { const v = normalizePhone(s); cands.push({ field: 'phone', op: '==', value: v, test: (d) => d.phone === v }) }
    else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) { const v = s.toLowerCase(); cands.push({ field: 'email', op: '==', value: v, test: (d) => d.email === v }) }
    else if (s.startsWith('@')) { const v = normalizeInstagram(s); cands.push({ field: 'instagram', op: '==', value: v, test: (d) => d.instagram === v }) }
    else prefix = normalizeText(s)
  }
  if (atendenteUid !== null) { /* já entrou acima */ }
  else if (p.ownerId !== undefined) { const v = p.ownerId; cands.push({ field: 'ownerId', op: '==', value: v, test: (d) => d.ownerId === v }) }
  if (p.tag) { const v = normalizeText(p.tag); cands.push({ field: 'tags', op: 'array-contains', value: v, test: (d) => Array.isArray(d.tags) && d.tags.includes(v) }) }
  if (p.contentSourceId !== undefined) { const v = p.contentSourceId; cands.push({ field: 'contentSourceId', op: '==', value: v, test: (d) => d.contentSourceId === v }) }
  if (p.channel) { const v = p.channel; cands.push({ field: 'channel', op: '==', value: v, test: (d) => d.channel === v }) }
  const [first, ...rest] = cands
  return {
    ...(first ? { indexed: { field: first.field, op: first.op, value: first.value } } : {}),
    ...(prefix !== undefined ? { prefix } : {}),
    memory: rest.map((c) => c.test),
  }
}

/** Serviço de contatos: validação + regras de visibilidade do atendente + duplicados + origem por vídeo. */
export function contactsService(ctx: Ctx) {
  const { repo, actor } = ctx
  const isAtendente = actor.role === 'atendente'
  const members = memberChecker(ctx)

  async function assertSourceExists(id: string | undefined) {
    if (!id) return
    try { await repo.get('crm_content_sources', id) } catch { throw new CrmError(400, 'Origem de conteúdo inexistente nesta empresa.') }
  }
  async function findDuplicate(c: ParsedContact, ignoreId?: string) {
    for (const field of ['phone', 'email', 'instagram'] as const) {
      const value = c[field]
      if (!value) continue
      // Sem servidor, o atendente só consulta o que vê: o aviso de duplicado vale entre os contatos dele ou sem dono.
      const mine = (q: Query) => (ctx.serverless && isAtendente ? q.where('ownerId', 'in', [actor.uid, NO_OWNER]) : q)
      const hit = (await repo.query('crm_contacts', (q) => mine(q.where(field, '==', value)).limit(2))).find((d) => d.id !== ignoreId)
      if (hit) throw new CrmError(409, `Já existe um contato com este ${DUP_LABEL[field]}.`, { duplicateOf: hit.id })
    }
  }
  const derived = (c: ParsedContact) => ({
    ...(c.name !== undefined ? { searchName: normalizeText(c.name) } : {}),
    ...(c.consent ? { consent: { ...c.consent, at: ctx.now().toISOString(), recordedBy: actor.uid } } : {}),
  })

  async function loadVisible(id: string) {
    const loaded = await repo.load('crm_contacts', id)
    if (!visibleTo(actor, loaded.data.ownerId)) throw notFound()
    return loaded
  }
  async function getVisible(id: string): Promise<WithId> {
    const { data } = await loadVisible(id)
    return { id, ...data }
  }

  return {
    async create(body: unknown): Promise<WithId> {
      const input = parseContact(body, false)
      // Atendente só cria contato dele; gestor/admin podem escolher o dono (ou deixar sem dono).
      const ownerId = isAtendente ? actor.uid : input.ownerId ?? NO_OWNER
      await members.assertOwner(ownerId)
      await assertSourceExists(input.contentSourceId)
      await findDuplicate(input)
      return repo.create('crm_contacts', { tags: [], contentSourceId: '', phone: '', email: '', instagram: '', ...input, ...derived(input), ownerId })
    },

    get: getVisible,

    /** Nome ou origem mudou → atualiza os campos desnormalizados nos negócios do contato (no mesmo lote). */
    async update(id: string, body: unknown): Promise<WithId> {
      const input = parseContact(body, true)
      const loaded = await loadVisible(id)
      if (isAtendente && input.ownerId !== undefined && input.ownerId !== actor.uid) throw new CrmError(403, 'Atendente só pode assumir o contato para si.')
      await members.assertOwner(input.ownerId)
      await assertSourceExists(input.contentSourceId)
      await findDuplicate(input, id)
      const w = repo.writer()
      const after = w.update('crm_contacts', loaded, { ...input, ...derived(input) })
      const denorm: Record<string, unknown> = {}
      if (input.name !== undefined && input.name !== loaded.data.name) denorm.contactName = input.name
      if (input.contentSourceId !== undefined && input.contentSourceId !== loaded.data.contentSourceId) denorm.contentSourceId = input.contentSourceId
      if (Object.keys(denorm).length) {
        // Leitura direta (sem filtro de dono): o nome do contato é atualizado em todos os negócios dele.
        // Sem servidor, o atendente só alcança os negócios dele ou sem dono (o banco recusa os outros).
        const reach = (q: Query) => (ctx.serverless && isAtendente ? q.where('ownerId', 'in', [actor.uid, NO_OWNER]) : q)
        for (const d of await repo.queryLoaded('crm_deals', (q) => reach(q.where('contactId', '==', id)).limit(400))) w.update('crm_deals', d, denorm)
      }
      await w.commit()
      return after
    },

    /** Apagar a pedido do titular (LGPD): só admin; leva junto histórico, negócios e tarefas; auditoria sem dados pessoais. */
    async erase(id: string) {
      assertRole(actor, 'admin')
      const contact = await repo.load('crm_contacts', id)
      const w = repo.writer()
      const removed = new Set<string>()
      const drop = (col: Parameters<typeof w.remove>[0], d: Parameters<typeof w.remove>[1]) => {
        if (removed.has(`${col}/${d.ref.id}`)) return
        removed.add(`${col}/${d.ref.id}`)
        w.remove(col, d)
      }
      const deals = await repo.queryLoaded('crm_deals', (q) => q.where('contactId', '==', id))
      for (const d of deals) drop('crm_deals', d)
      // histórico, tarefas e decisões sobre sugestões (que guardam o motivo e o id do contato/negócio)
      for (const col of ['crm_activities', 'crm_tasks', 'crm_suggestions'] as const) {
        for (const d of await repo.queryLoaded(col, (q) => q.where('contactId', '==', id))) drop(col, d)
        for (const deal of deals)
          for (const d of await repo.queryLoaded(col, (q) => q.where('dealId', '==', deal.ref.id))) drop(col, d)
      }
      w.remove('crm_contacts', contact)
      await w.commit()
    },

    /** Portabilidade (LGPD): contato + todo o histórico. Admin/gestor. A exportação fica registrada na auditoria. */
    async exportData(id: string): Promise<ContactExport> {
      assertRole(actor, 'admin', 'gestor')
      const contact = await getVisible(id)
      const byContact = (q: Query) => q.where('contactId', '==', id)
      const [activities, deals, tasks] = await Promise.all([
        repo.query('crm_activities', (q) => byContact(q).orderBy('createdAt', 'desc')),
        repo.query('crm_deals', byContact),
        repo.query('crm_tasks', byContact),
      ])
      const w = repo.writer()
      w.log('crm_exports', id, 'create', null, { contactId: id, activities: activities.length, deals: deals.length, tasks: tasks.length })
      await w.commit()
      const { settings } = await readCompany(ctx, actor.companyId)
      return {
        contact: contact as unknown as ContactExport['contact'],
        activities: activities as unknown as ContactExport['activities'],
        deals: deals.map((d) => presentDeal(d, actor, settings)) as unknown as ContactExport['deals'],
        tasks: tasks as unknown as ContactExport['tasks'],
        exportedAt: ctx.now().toISOString(),
      }
    },

    async list(p: ContactListQuery) {
      const limit = Math.min(Math.max(1, p.limit ?? 50), 100)
      const plan = contactListPlan(p, isAtendente ? actor.uid : null)
      let cursor: [string, string] | null = null
      if (p.after) {
        const sep = p.after.lastIndexOf('|')
        if (sep < 0) throw new CrmError(400, 'Cursor inválido.')
        cursor = [p.after.slice(0, sep), p.after.slice(sep + 1)]
      }
      // Sem filtro em memória, um lote basta (limit + 1). Com filtro em memória, lê em lotes até encher a página
      // ou chegar ao teto de leitura; nesse caso devolve o que achou e um cursor para continuar de onde parou.
      const batch = plan.memory.length ? CONTACT_SCAN.batch : limit + 1
      const found: WithId[] = []
      let scanned = 0
      let lastScanned: WithId | null = null
      let exhausted = false
      while (found.length <= limit && (!plan.memory.length || scanned < CONTACT_SCAN.max)) {
        const after = cursor
        const rows = await repo.query('crm_contacts', (q0) => {
          let q: Query = q0
          if (plan.indexed) q = q.where(plan.indexed.field, plan.indexed.op, plan.indexed.value)
          if (plan.prefix !== undefined) q = q.where('searchName', '>=', plan.prefix).where('searchName', '<', plan.prefix + '\uf8ff')
          q = q.orderBy('searchName').orderBy('__name__')
          if (after) q = q.startAfter(after[0], after[1])
          return q.limit(batch)
        })
        for (const r of rows) {
          scanned++
          lastScanned = r
          if (plan.memory.every((m) => m(r))) found.push(r)
          if (found.length > limit) break
        }
        if (rows.length < batch) { exhausted = true; break }
        if (lastScanned) cursor = [String(lastScanned.searchName ?? ''), lastScanned.id]
      }
      const page = found.slice(0, limit)
      const last = page[page.length - 1]
      let next: string | null = null
      if (found.length > limit && last) next = `${last.searchName}|${last.id}`
      else if (!exhausted && lastScanned && found.length <= limit) next = `${lastScanned.searchName}|${lastScanned.id}` // teto de leitura: continua depois
      return { items: page, next }
    },

    async addActivity(contactId: string, body: unknown): Promise<WithId> {
      const a = parseActivity(body)
      await loadVisible(contactId)
      if (a.dealId) {
        const deal = await repo.load('crm_deals', a.dealId).catch(() => { throw new CrmError(400, 'Negócio inexistente nesta empresa.') })
        if (deal.data.contactId !== contactId) throw new CrmError(400, 'Este negócio não é deste contato.')
      }
      return repo.create('crm_activities', { contactId, ...a })
    },
    async listActivities(contactId: string): Promise<WithId[]> {
      await loadVisible(contactId)
      return repo.query('crm_activities', (q) => q.where('contactId', '==', contactId).orderBy('createdAt', 'desc').limit(200))
    },
  }
}
