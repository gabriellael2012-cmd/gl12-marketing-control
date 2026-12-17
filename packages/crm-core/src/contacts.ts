import type { Query } from 'firebase-admin/firestore'
import type { ContactExport, ContactListQuery } from '@gl12/crm-contract'
import { memberChecker, readCompany, type Ctx } from './context.js'
import { assertRole, NO_OWNER, visibleTo } from './permissions.js'
import { CrmError, notFound, type WithId } from './types.js'
import { normalizeInstagram, normalizePhone, normalizeText, parseActivity, parseContact, type ParsedContact } from './validate.js'
import { presentDeal } from './deals.js'

const DUP_LABEL = { phone: 'telefone', email: 'e-mail', instagram: 'Instagram' } as const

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
      const hit = (await repo.query('crm_contacts', (q) => q.where(field, '==', value).limit(2))).find((d) => d.id !== ignoreId)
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
        for (const d of await repo.queryLoaded('crm_deals', (q) => q.where('contactId', '==', id).limit(400))) w.update('crm_deals', d, denorm)
      }
      await w.commit()
      return after
    },

    /** Apagar a pedido do titular (LGPD): só admin; leva junto histórico, negócios e tarefas; auditoria sem dados pessoais. */
    async erase(id: string) {
      assertRole(actor, 'admin')
      const contact = await repo.load('crm_contacts', id)
      const w = repo.writer()
      for (const col of ['crm_activities', 'crm_deals', 'crm_tasks'] as const)
        for (const d of await repo.queryLoaded(col, (q) => q.where('contactId', '==', id))) w.remove(col, d)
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
      const rows = await repo.query('crm_contacts', (q0) => {
        let q: Query = q0
        if (isAtendente) q = q.where('ownerId', 'in', [actor.uid, NO_OWNER])
        else if (p.ownerId !== undefined) q = q.where('ownerId', '==', p.ownerId)
        if (p.channel) q = q.where('channel', '==', p.channel)
        if (p.contentSourceId !== undefined) q = q.where('contentSourceId', '==', p.contentSourceId)
        if (p.tag) q = q.where('tags', 'array-contains', normalizeText(p.tag))
        const s = (p.q ?? '').trim()
        if (s) {
          if (/^[\d\s()+-]{8,}$/.test(s)) q = q.where('phone', '==', normalizePhone(s))
          else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) q = q.where('email', '==', s.toLowerCase())
          else if (s.startsWith('@')) q = q.where('instagram', '==', normalizeInstagram(s))
          else { const n = normalizeText(s); q = q.where('searchName', '>=', n).where('searchName', '<', n + '\uf8ff') }
        }
        q = q.orderBy('searchName').orderBy('__name__')
        if (p.after) {
          const sep = p.after.lastIndexOf('|')
          if (sep < 0) throw new CrmError(400, 'Cursor inválido.')
          q = q.startAfter(p.after.slice(0, sep), p.after.slice(sep + 1))
        }
        return q.limit(limit + 1)
      })
      const page = rows.slice(0, limit)
      const last = page[page.length - 1]
      return { items: page, next: rows.length > limit && last ? `${last.searchName}|${last.id}` : null }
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
