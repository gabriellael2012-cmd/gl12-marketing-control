import { CHANNELS, type Channel, type ContactInput } from '@gl12/crm-contract'
import { normalizePhone } from './format'

/**
 * Validação do contato no navegador — espelha as regras do servidor (packages/crm-core/src/validate.ts),
 * para que a pessoa veja o erro antes de enviar. O servidor valida de novo de qualquer forma.
 */
export type ContactFormValues = {
  name: string
  phone: string
  email: string
  instagram: string
  companyName: string
  jobTitle: string
  city: string
  channel: Channel | ''
  contentSourceId: string
  tags: string[]
  ownerId: string
  consentGiven: boolean | null
  consentText: string
}

export type FieldErrors = Partial<Record<keyof ContactFormValues | 'consent', string>>

export const emptyContactForm = (): ContactFormValues => ({
  name: '',
  phone: '',
  email: '',
  instagram: '',
  companyName: '',
  jobTitle: '',
  city: '',
  channel: '',
  contentSourceId: '',
  tags: [],
  ownerId: '',
  consentGiven: null,
  consentText: '',
})

const LIMITS = { name: 120, phone: 30, email: 120, instagram: 40, companyName: 120, jobTitle: 80, city: 80 } as const

export function validateContact(v: ContactFormValues, opts: { partial?: boolean } = {}): FieldErrors {
  const e: FieldErrors = {}
  const name = v.name.trim()
  if (!name) e.name = 'Informe o nome.'
  else if (name.length > LIMITS.name) e.name = `Use até ${LIMITS.name} caracteres.`

  const phone = v.phone.trim()
  if (phone) {
    if (phone.length > LIMITS.phone) e.phone = 'Telefone longo demais.'
    else {
      const n = normalizePhone(phone)
      if (n.length < 10 || n.length > 15) e.phone = 'Telefone inválido. Use DDD + número, ex.: (11) 91234-5678.'
    }
  }
  const email = v.email.trim().toLowerCase()
  if (email) {
    if (email.length > LIMITS.email) e.email = `Use até ${LIMITS.email} caracteres.`
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'E-mail inválido.'
  }
  const ig = v.instagram.trim().replace(/^@/, '').toLowerCase()
  if (ig && !/^[a-z0-9._]{1,30}$/.test(ig)) e.instagram = 'Use só letras, números, ponto e _ (até 30).'
  for (const k of ['companyName', 'jobTitle', 'city'] as const) {
    if (v[k].trim().length > LIMITS[k]) e[k] = `Use até ${LIMITS[k]} caracteres.`
  }
  if (!v.channel || !(CHANNELS as readonly string[]).includes(v.channel)) e.channel = 'Escolha por onde o contato chegou.'
  if (v.tags.length > 20) e.tags = 'No máximo 20 etiquetas.'
  else if (v.tags.some((t) => !t.trim() || t.trim().length > 30)) e.tags = 'Cada etiqueta pode ter até 30 caracteres.'
  if (!opts.partial || v.consentGiven !== null || v.consentText) {
    if (v.consentGiven === null) e.consent = 'Informe se a pessoa autorizou o contato comercial.'
    else if (!v.consentText.trim()) e.consentText = 'Descreva como/onde o consentimento foi obtido.'
    else if (v.consentText.trim().length > 500) e.consentText = 'Use até 500 caracteres.'
  }
  return e
}

export function toContactInput(v: ContactFormValues): ContactInput {
  const opt = (s: string) => s.trim()
  return {
    name: v.name.trim(),
    phone: opt(v.phone) ? normalizePhone(v.phone) : '',
    email: opt(v.email).toLowerCase(),
    instagram: opt(v.instagram).replace(/^@/, '').toLowerCase(),
    companyName: opt(v.companyName),
    jobTitle: opt(v.jobTitle),
    city: opt(v.city),
    channel: v.channel as Channel,
    contentSourceId: v.contentSourceId,
    tags: v.tags,
    ownerId: v.ownerId,
    consent: { given: Boolean(v.consentGiven), text: v.consentText.trim() },
  }
}

/** Mapeia nomes de campo do servidor (`fields`) para os do formulário. */
export function mapServerFields(fields: Record<string, string> | undefined): FieldErrors {
  if (!fields) return {}
  const out: FieldErrors = {}
  for (const [k, msg] of Object.entries(fields)) {
    const key = (k === 'consent.text' ? 'consentText' : k === 'consent.given' ? 'consent' : k) as keyof FieldErrors
    out[key] = msg
  }
  return out
}
