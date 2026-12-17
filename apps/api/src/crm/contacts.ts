import type { Firestore, Query } from 'firebase-admin/firestore'
import type { AuthenticatedUser } from '../types/express.js'
import { crmRepo } from './repo.js'
import { CrmError } from './types.js'
import { normalizeInstagram, normalizePhone, normalizeText, parseActivity, parseContact, type ContactInput } from './validate.js'

type Doc = Record<string, unknown> & { id: string }

/** Serviço de contatos: validação + regras de visibilidade do atendente + duplicados + origem por vídeo. */
export function contactsService(db: Firestore, user: AuthenticatedUser, requestedCompanyId?: string) {
  const repo = crmRepo(db, user, requestedCompanyId)
  const isAtendente = user.role === 'atendente'
  const NO_OWNER = '' // "sem dono"

  // Atendente enxerga contatos dele ou sem dono (CRM_SPEC §4).
  const visible = (c: Record<string, unknown>) => !isAtendente || c.ownerId === user.uid || c.ownerId === NO_OWNER

  async function assertSourceExists(id: string | undefined) {
    if (!id) return
    try { await repo.get('crm_content_sources', id) } catch { throw new CrmError(400, 'Origem de conteúdo inexistente nesta empresa.') }
  }
  async function findDuplicate(c: ContactInput, ignoreId?: string) {
    for (const [field, value] of [['phone', c.phone], ['email', c.email], ['instagram', c.instagram]] as const) {
      if (!value) continue
      const hit = (await repo.query('crm_contacts', (q) => q.where(field, '==', value).limit(2))).find((d) => d.id !== ignoreId)
      if (hit) throw new CrmError(409, `Já existe um contato com este ${field === 'phone' ? 'telefone' : field === 'email' ? 'e-mail' : 'Instagram'}.`, { duplicateOf: hit.id })
    }
  }
  const derived = (c: ContactInput) => ({
    ...(c.name !== undefined ? { searchName: normalizeText(c.name) } : {}),
    ...(c.consent ? { consent: { ...c.consent, at: new Date().toISOString(), recordedBy: user.uid } } : {}),
  })

  async function getVisible(id: string): Promise<Doc> {
    const c = await repo.get('crm_contacts', id)
    if (!visible(c)) throw new CrmError(404, 'Não encontrado.')
    return c
  }

  return {
    async create(body: unknown): Promise<Doc> {
      const input = parseContact(body, false)
      // Atendente só cria contato dele; gestor/admin podem escolher o dono (ou deixar sem dono).
      const ownerId = isAtendente ? user.uid : input.ownerId ?? NO_OWNER
      await assertSourceExists(input.contentSourceId)
      await findDuplicate(input)
      return repo.create('crm_contacts', { tags: [], contentSourceId: '', phone: '', email: '', instagram: '', ...input, ...derived(input), ownerId })
    },

    get: getVisible,

    async update(id: string, body: unknown): Promise<Doc> {
      const input = parseContact(body, true)
      await getVisible(id)
      if (isAtendente && input.ownerId !== undefined && input.ownerId !== user.uid) throw new CrmError(403, 'Atendente só pode assumir o contato para si.')
      await assertSourceExists(input.contentSourceId)
      await findDuplicate(input, id)
      return repo.update('crm_contacts', id, { ...input, ...derived(input) })
    },

    /** Apagar a pedido do titular (LGPD): só admin; leva junto o histórico; a auditoria guarda só o fato (sem dados pessoais). */
    async erase(id: string) {
      await repo.get('crm_contacts', id)
      await repo.removeWhere('crm_activities', (q) => q.where('contactId', '==', id))
      await repo.remove('crm_contacts', id)
    },

    async list(p: { q?: string; tag?: string; ownerId?: string; channel?: string; contentSourceId?: string; limit?: number; after?: string }) {
      const limit = Math.min(Math.max(1, p.limit ?? 50), 100)
      const rows = await repo.query('crm_contacts', (q0) => {
        let q: Query = q0
        if (isAtendente) q = q.where('ownerId', 'in', [user.uid, NO_OWNER])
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
        if (p.after) { const [n, id] = p.after.split('|'); q = q.startAfter(n, id) }
        return q.limit(limit + 1)
      })
      const page = rows.slice(0, limit)
      const last = page[page.length - 1]
      return { items: page, next: rows.length > limit && last ? `${last.searchName}|${last.id}` : null }
    },

    async addActivity(contactId: string, body: unknown): Promise<Doc> {
      const a = parseActivity(body)
      await getVisible(contactId)
      return repo.create('crm_activities', { contactId, ...a })
    },
    async listActivities(contactId: string): Promise<Doc[]> {
      await getVisible(contactId)
      const rows = await repo.query('crm_activities', (q) => q.where('contactId', '==', contactId).orderBy('createdAt', 'desc').limit(200))
      return rows
    },
  }
}
