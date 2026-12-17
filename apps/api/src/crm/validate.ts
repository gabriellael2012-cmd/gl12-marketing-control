import { CrmError } from './types.js'

// Validação sem dependência externa (regras pequenas e explícitas). Erros em português, sem detalhes internos.
type Raw = Record<string, unknown>
const fail = (msgs: string[]) => new CrmError(400, msgs.join(' '))

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max + 1) : undefined)
export const normalizeText = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
export const normalizePhone = (s: string) => {
  const d = s.replace(/\D/g, '')
  return d.length === 10 || d.length === 11 ? `55${d}` : d // número BR sem DDI recebe 55
}
export const normalizeInstagram = (s: string) => s.trim().replace(/^@/, '').toLowerCase()

export const CHANNELS = ['instagram', 'whatsapp', 'indicacao', 'site', 'presencial', 'outro'] as const
export const ACTIVITY_TYPES = ['nota', 'ligacao', 'mensagem', 'reuniao'] as const

export type ContactInput = {
  name?: string
  phone?: string
  email?: string
  instagram?: string
  companyName?: string
  jobTitle?: string
  city?: string
  channel?: string
  contentSourceId?: string
  tags?: string[]
  ownerId?: string
  consent?: { given: boolean; text: string }
}

/** `partial` = PATCH (só valida o que veio). Criação exige nome, canal de origem e consentimento explícito. */
export function parseContact(body: unknown, partial: boolean): ContactInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) throw fail(['Corpo inválido.'])
  const b = body as Raw
  const errs: string[] = []
  const out: ContactInput = {}

  const opt = (key: 'phone' | 'email' | 'instagram' | 'companyName' | 'jobTitle' | 'city', max: number) => {
    if (b[key] === undefined) return
    const v = str(b[key], max)
    if (v === undefined || v.length > max) { errs.push(`${key} inválido (texto até ${max} caracteres).`); return }
    out[key] = v
  }

  if (b.name !== undefined || !partial) {
    const v = str(b.name, 120)
    if (!v || v.length > 120) errs.push('Nome é obrigatório (até 120 caracteres).')
    else out.name = v
  }
  opt('phone', 30); opt('email', 120); opt('instagram', 40); opt('companyName', 120); opt('jobTitle', 80); opt('city', 80)
  if (out.phone !== undefined && out.phone !== '') {
    out.phone = normalizePhone(out.phone)
    if (out.phone.length < 10 || out.phone.length > 15) errs.push('Telefone inválido.')
  }
  if (out.email !== undefined && out.email !== '') {
    out.email = out.email.toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)) errs.push('E-mail inválido.')
  }
  if (out.instagram) out.instagram = normalizeInstagram(out.instagram)
  if (out.instagram && !/^[a-z0-9._]{1,30}$/.test(out.instagram)) errs.push('Instagram inválido.')

  if (b.channel !== undefined || !partial) {
    if (typeof b.channel !== 'string' || !(CHANNELS as readonly string[]).includes(b.channel)) errs.push(`Origem (canal) é obrigatória: ${CHANNELS.join(', ')}.`)
    else out.channel = b.channel
  }
  if (b.contentSourceId !== undefined) {
    if (typeof b.contentSourceId !== 'string' || b.contentSourceId.length > 40) errs.push('contentSourceId inválido.')
    else out.contentSourceId = b.contentSourceId // '' = "não sei"; existência é checada no serviço
  }
  if (b.tags !== undefined) {
    if (!Array.isArray(b.tags) || b.tags.length > 20 || b.tags.some((t) => typeof t !== 'string' || !t.trim() || t.trim().length > 30)) errs.push('Etiquetas: até 20, cada uma com até 30 caracteres.')
    else out.tags = [...new Set((b.tags as string[]).map((t) => normalizeText(t)))]
  }
  if (b.ownerId !== undefined) {
    if (typeof b.ownerId !== 'string' || b.ownerId.length > 128) errs.push('ownerId inválido.')
    else out.ownerId = b.ownerId
  }
  if (b.consent !== undefined || !partial) {
    const c = b.consent as Raw | undefined
    if (!c || typeof c.given !== 'boolean' || typeof c.text !== 'string' || !c.text.trim() || c.text.length > 500) errs.push('Consentimento é obrigatório: { given: true|false, text: "como/onde foi obtido" }.')
    else out.consent = { given: c.given, text: c.text.trim() }
  }
  if (errs.length) throw fail(errs)
  return out
}

export function parseActivity(body: unknown): { type: string; text: string } {
  const b = (typeof body === 'object' && body !== null ? body : {}) as Raw
  const text = str(b.text, 2000)
  if (typeof b.type !== 'string' || !(ACTIVITY_TYPES as readonly string[]).includes(b.type) || !text || text.length > 2000)
    throw fail([`Atividade: type (${ACTIVITY_TYPES.join(', ')}) e text (até 2000 caracteres) são obrigatórios.`])
  return { type: b.type, text }
}

export function parseContentSource(body: unknown): { name: string; kind: string; publishedAt?: string; url?: string; active: boolean } {
  const b = (typeof body === 'object' && body !== null ? body : {}) as Raw
  const name = str(b.name, 80)
  const kinds = ['video', 'post', 'anuncio', 'outro']
  if (!name || name.length > 80 || typeof b.kind !== 'string' || !kinds.includes(b.kind)) throw fail([`Origem de conteúdo: name (até 80) e kind (${kinds.join(', ')}) são obrigatórios.`])
  const url = str(b.url, 300)
  if (url && (url.length > 300 || !/^https?:\/\//.test(url))) throw fail(['url inválida (precisa começar com http:// ou https://).'])
  const publishedAt = str(b.publishedAt, 10)
  if (publishedAt && !/^\d{4}-\d{2}-\d{2}$/.test(publishedAt)) throw fail(['publishedAt deve ser AAAA-MM-DD.'])
  return { name, kind: b.kind, ...(url ? { url } : {}), ...(publishedAt ? { publishedAt } : {}), active: b.active === false ? false : true }
}
