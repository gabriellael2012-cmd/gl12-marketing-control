import {
  CHANNELS,
  CONTENT_KINDS,
  displayNameProblem,
  MANUAL_ACTIVITY_TYPES,
  normalizeDisplayName,
  type Branding,
  type Channel,
  type CompanyCreateInput,
  type ContactInput,
  type ContentKind,
  type DealInput,
  type DealPatch,
  type InviteAcceptInput,
  type Role,
  type StageKind,
  type SuggestionDecision,
  type TaskInput,
} from '@gl12/crm-contract'
import { isRole } from './permissions.js'
import { isValidDay, parseIsoDateTime } from './time.js'
import { CrmError } from './types.js'

// Validação sem dependência externa (regras pequenas e explícitas). Erros em português, sem detalhes internos.
type Raw = Record<string, unknown>
const fail = (msgs: string[]) => new CrmError(400, msgs.join(' '))

export function obj(body: unknown): Raw {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) throw fail(['Corpo inválido.'])
  return body as Raw
}
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max + 1) : undefined)
const isId = (v: unknown, max = 128): v is string => typeof v === 'string' && v.length > 0 && v.length <= max && !v.includes('/')

export const normalizeText = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
export const normalizePhone = (s: string) => {
  const d = s.replace(/\D/g, '')
  return d.length === 10 || d.length === 11 ? `55${d}` : d // número BR sem DDI recebe 55
}
export const normalizeInstagram = (s: string) => s.trim().replace(/^@/, '').toLowerCase()
export const normalizeEmail = (s: string) => s.trim().toLowerCase()
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const HEX_RE = /^#[0-9a-fA-F]{6}$/

/** Etiquetas: sem acento, minúsculas, sem duplicar. */
export function parseTags(v: unknown, max = 20): string[] | null {
  if (!Array.isArray(v) || v.length > max || v.some((t) => typeof t !== 'string' || !t.trim() || t.trim().length > 30)) return null
  return [...new Set((v as string[]).map((t) => normalizeText(t)))]
}

export type ParsedContact = Partial<ContactInput>

/** `partial` = PATCH (só valida o que veio). Criação exige nome, canal de origem e consentimento explícito. */
export function parseContact(body: unknown, partial: boolean): ParsedContact {
  const b = obj(body)
  const errs: string[] = []
  const out: ParsedContact = {}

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
    out.email = normalizeEmail(out.email)
    if (!EMAIL_RE.test(out.email)) errs.push('E-mail inválido.')
  }
  if (out.instagram) out.instagram = normalizeInstagram(out.instagram)
  if (out.instagram && !/^[a-z0-9._]{1,30}$/.test(out.instagram)) errs.push('Instagram inválido.')

  if (b.channel !== undefined || !partial) {
    if (typeof b.channel !== 'string' || !(CHANNELS as readonly string[]).includes(b.channel)) errs.push(`Origem (canal) é obrigatória: ${CHANNELS.join(', ')}.`)
    else out.channel = b.channel as Channel
  }
  if (b.contentSourceId !== undefined) {
    if (typeof b.contentSourceId !== 'string' || b.contentSourceId.length > 40 || b.contentSourceId.includes('/')) errs.push('contentSourceId inválido.')
    else out.contentSourceId = b.contentSourceId // '' = "não sei"; existência é checada no serviço
  }
  if (b.tags !== undefined) {
    const tags = parseTags(b.tags)
    if (!tags) errs.push('Etiquetas: até 20, cada uma com até 30 caracteres.')
    else out.tags = tags
  }
  if (b.ownerId !== undefined) {
    if (typeof b.ownerId !== 'string' || b.ownerId.length > 128 || b.ownerId.includes('/')) errs.push('ownerId inválido.')
    else out.ownerId = b.ownerId
  }
  if (b.consent !== undefined || !partial) {
    const c = b.consent as Raw | undefined
    if (!c || typeof c !== 'object' || typeof c.given !== 'boolean' || typeof c.text !== 'string' || !c.text.trim() || c.text.length > 500) errs.push('Consentimento é obrigatório: { given: true|false, text: "como/onde foi obtido" }.')
    else out.consent = { given: c.given, text: c.text.trim() }
  }
  if (errs.length) throw fail(errs)
  return out
}

export function parseActivity(body: unknown): { type: string; text: string; dealId?: string } {
  const b = obj(body)
  const text = str(b.text, 2000)
  if (typeof b.type !== 'string' || !(MANUAL_ACTIVITY_TYPES as readonly string[]).includes(b.type) || !text || text.length > 2000)
    throw fail([`Atividade: type (${MANUAL_ACTIVITY_TYPES.join(', ')}) e text (até 2000 caracteres) são obrigatórios.`])
  if (b.dealId !== undefined && !isId(b.dealId)) throw fail(['dealId inválido.'])
  return { type: b.type, text, ...(b.dealId ? { dealId: b.dealId as string } : {}) }
}

export function parseContentSource(body: unknown): { name: string; kind: ContentKind; publishedAt?: string; url?: string; active: boolean } {
  const b = obj(body)
  const name = str(b.name, 80)
  if (!name || name.length > 80 || typeof b.kind !== 'string' || !(CONTENT_KINDS as readonly string[]).includes(b.kind)) throw fail([`Origem de conteúdo: name (até 80) e kind (${CONTENT_KINDS.join(', ')}) são obrigatórios.`])
  const url = str(b.url, 300)
  if (url && (url.length > 300 || !/^https?:\/\/[^\s]+$/.test(url))) throw fail(['url inválida (precisa começar com http:// ou https://).'])
  const publishedAt = str(b.publishedAt, 10)
  if (publishedAt && !isValidDay(publishedAt)) throw fail(['publishedAt deve ser uma data AAAA-MM-DD.'])
  if (b.active !== undefined && typeof b.active !== 'boolean') throw fail(['active deve ser verdadeiro ou falso.'])
  return { name, kind: b.kind as ContentKind, ...(url ? { url } : {}), ...(publishedAt ? { publishedAt } : {}), active: b.active !== false }
}

/* ------------------------------ funil ------------------------------ */

export type ParsedStage = { id?: string; name: string; kind: StageKind; staleDays?: number; messageTemplate?: string }
export const STAGE_KINDS: readonly StageKind[] = ['open', 'won', 'lost']

export function parsePipeline(body: unknown): { name: string; stages: ParsedStage[]; isDefault?: boolean } {
  const b = obj(body)
  const errs: string[] = []
  const name = str(b.name, 60)
  if (!name || name.length > 60) errs.push('Nome do funil é obrigatório (até 60 caracteres).')
  if (!Array.isArray(b.stages) || b.stages.length < 3 || b.stages.length > 20) {
    errs.push('O funil precisa de 3 a 20 etapas.')
    throw fail(errs)
  }
  const stages: ParsedStage[] = []
  b.stages.forEach((raw, i) => {
    const s = (typeof raw === 'object' && raw !== null ? raw : {}) as Raw
    const n = str(s.name, 40)
    const label = `Etapa ${i + 1}:`
    if (!n || n.length > 40) errs.push(`${label} nome é obrigatório (até 40 caracteres).`)
    if (typeof s.kind !== 'string' || !(STAGE_KINDS as readonly string[]).includes(s.kind)) errs.push(`${label} tipo deve ser open, won ou lost.`)
    if (s.id !== undefined && !(typeof s.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(s.id))) errs.push(`${label} id inválido.`)
    if (s.staleDays !== undefined && !(Number.isInteger(s.staleDays) && (s.staleDays as number) >= 1 && (s.staleDays as number) <= 365)) errs.push(`${label} staleDays deve ser um inteiro de 1 a 365.`)
    const tpl = s.messageTemplate === undefined ? undefined : str(s.messageTemplate, 1000)
    if (s.messageTemplate !== undefined && (tpl === undefined || tpl.length > 1000)) errs.push(`${label} modelo de mensagem até 1000 caracteres.`)
    if (n && typeof s.kind === 'string')
      stages.push({
        ...(typeof s.id === 'string' ? { id: s.id } : {}),
        name: n,
        kind: s.kind as StageKind,
        ...(s.staleDays !== undefined ? { staleDays: s.staleDays as number } : {}),
        ...(tpl ? { messageTemplate: tpl } : {}),
      })
  })
  for (const k of STAGE_KINDS) if (!stages.some((s) => s.kind === k)) errs.push(`O funil precisa de ao menos uma etapa do tipo ${k === 'open' ? 'aberta (open)' : k === 'won' ? 'ganha (won)' : 'perdida (lost)'}.`)
  const ids = stages.map((s) => s.id).filter(Boolean)
  if (new Set(ids).size !== ids.length) errs.push('Há etapas com o mesmo id.')
  const names = stages.map((s) => normalizeText(s.name))
  if (new Set(names).size !== names.length) errs.push('Há etapas com o mesmo nome.')
  if (b.isDefault !== undefined && typeof b.isDefault !== 'boolean') errs.push('isDefault deve ser verdadeiro ou falso.')
  if (errs.length) throw fail(errs)
  return { name: name!, stages, ...(typeof b.isDefault === 'boolean' ? { isDefault: b.isDefault } : {}) }
}

/* ------------------------------ negócios ------------------------------ */

const MAX_CENTS = 1_000_000_000_000 // R$ 10 bilhões

export function parseDeal(body: unknown, partial: false): DealInput
export function parseDeal(body: unknown, partial: true): DealPatch
export function parseDeal(body: unknown, partial: boolean): DealInput | DealPatch {
  const b = obj(body)
  const errs: string[] = []
  const out: Partial<DealInput> = {}
  if (!partial) {
    if (!isId(b.contactId)) errs.push('contactId é obrigatório.')
    else out.contactId = b.contactId
    if (!isId(b.pipelineId)) errs.push('pipelineId é obrigatório.')
    else out.pipelineId = b.pipelineId
    if (b.stageId !== undefined) {
      if (!isId(b.stageId, 40)) errs.push('stageId inválido.')
      else out.stageId = b.stageId
    }
  } else {
    for (const k of ['contactId', 'pipelineId', 'stageId'] as const)
      if (b[k] !== undefined) errs.push(k === 'stageId' ? 'Para mudar de etapa use PATCH /deals/:id/stage.' : `${k} não pode ser alterado.`)
  }
  if (b.title !== undefined || !partial) {
    const t = str(b.title, 120)
    if (!t || t.length > 120) errs.push('Título é obrigatório (até 120 caracteres).')
    else out.title = t
  }
  if (b.valueCents !== undefined && b.valueCents !== null) {
    if (!Number.isSafeInteger(b.valueCents) || (b.valueCents as number) < 0 || (b.valueCents as number) > MAX_CENTS) errs.push('valueCents deve ser um inteiro em centavos, maior ou igual a zero.')
    else out.valueCents = b.valueCents as number
  }
  if (b.productInterest !== undefined) {
    const p = str(b.productInterest, 120)
    if (p === undefined || p.length > 120) errs.push('productInterest até 120 caracteres.')
    else out.productInterest = p
  }
  if (b.expectedCloseDate !== undefined && b.expectedCloseDate !== '') {
    if (!isValidDay(b.expectedCloseDate)) errs.push('expectedCloseDate deve ser AAAA-MM-DD.')
    else out.expectedCloseDate = b.expectedCloseDate
  }
  if (b.ownerId !== undefined) {
    if (typeof b.ownerId !== 'string' || b.ownerId.length > 128 || b.ownerId.includes('/')) errs.push('ownerId inválido.')
    else out.ownerId = b.ownerId
  }
  if (errs.length) throw fail(errs)
  return out as DealInput
}

export function parseStageChange(body: unknown): { stageId: string; lostReason?: string } {
  const b = obj(body)
  if (!isId(b.stageId, 40)) throw fail(['stageId é obrigatório.'])
  let lostReason: string | undefined
  if (b.lostReason !== undefined) {
    const r = str(b.lostReason, 200)
    if (r === undefined || r.length > 200) throw fail(['lostReason até 200 caracteres.'])
    lostReason = r || undefined
  }
  return { stageId: b.stageId, ...(lostReason ? { lostReason } : {}) }
}

/* ------------------------------ tarefas ------------------------------ */

export type ParsedTask = Partial<TaskInput> & { status?: 'open' | 'done' }
export function parseTask(body: unknown, partial: boolean): ParsedTask {
  const b = obj(body)
  const errs: string[] = []
  const out: ParsedTask = {}
  if (b.title !== undefined || !partial) {
    const t = str(b.title, 200)
    if (!t || t.length > 200) errs.push('Título da tarefa é obrigatório (até 200 caracteres).')
    else out.title = t
  }
  if (b.dueAt !== undefined || !partial) {
    const d = parseIsoDateTime(b.dueAt)
    if (!d) errs.push('dueAt é obrigatório (data e hora ISO 8601).')
    else out.dueAt = d.toISOString()
  }
  if (b.ownerId !== undefined) {
    if (typeof b.ownerId !== 'string' || b.ownerId.length > 128 || b.ownerId.includes('/')) errs.push('ownerId inválido.')
    else out.ownerId = b.ownerId
  }
  for (const k of ['contactId', 'dealId'] as const) {
    if (b[k] === undefined) continue
    if (b[k] !== '' && !isId(b[k])) errs.push(`${k} inválido.`)
    else out[k] = b[k] as string
  }
  if (b.status !== undefined) {
    if (!partial) errs.push('status não é enviado na criação (a tarefa nasce aberta).')
    else if (b.status !== 'open' && b.status !== 'done') errs.push('status deve ser open ou done.')
    else out.status = b.status
  }
  if (errs.length) throw fail(errs)
  return out
}

/* ------------------------------ sugestões ------------------------------ */

export function parseSuggestionDecision(body: unknown, now: Date): SuggestionDecision {
  const b = obj(body)
  if (b.action === 'accept') {
    const out: { action: 'accept'; taskTitle?: string; dueAt?: string } = { action: 'accept' }
    if (b.taskTitle !== undefined) {
      const t = str(b.taskTitle, 200)
      if (!t || t.length > 200) throw fail(['taskTitle até 200 caracteres.'])
      out.taskTitle = t
    }
    if (b.dueAt !== undefined) {
      const d = parseIsoDateTime(b.dueAt)
      if (!d) throw fail(['dueAt deve ser data e hora ISO 8601.'])
      out.dueAt = d.toISOString()
    }
    return out
  }
  if (b.action === 'snooze') {
    const d = parseIsoDateTime(b.until)
    if (!d || d.getTime() <= now.getTime()) throw fail(['until deve ser uma data futura (ISO 8601).'])
    if (d.getTime() - now.getTime() > 90 * 86_400_000) throw fail(['Adiamento máximo: 90 dias.'])
    return { action: 'snooze', until: d.toISOString() }
  }
  if (b.action === 'dismiss') {
    if (b.reason === undefined) return { action: 'dismiss' }
    const r = str(b.reason, 200)
    if (r === undefined || r.length > 200) throw fail(['reason até 200 caracteres.'])
    return r ? { action: 'dismiss', reason: r } : { action: 'dismiss' }
  }
  throw fail(['action deve ser accept, snooze ou dismiss.'])
}

/* ------------------------------ marca, configurações, equipe ------------------------------ */

export function isHttpsUrl(v: string): boolean {
  if (v.length > 500) return false
  try {
    const u = new URL(v)
    return u.protocol === 'https:' && !!u.hostname && !u.username && !u.password
  } catch {
    return false
  }
}

export function parseBranding(v: unknown, partial: boolean): Partial<Branding> & { logoUrl?: string } {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) throw fail(['branding inválido.'])
  const b = v as Raw
  const errs: string[] = []
  const out: Partial<Branding> = {}
  if (b.displayName !== undefined || !partial) {
    const n = str(b.displayName, 60)
    if (!n || n.length > 60) errs.push('Marca: nome exibido é obrigatório (até 60 caracteres).')
    else out.displayName = n
  }
  if (b.primaryColor !== undefined || !partial) {
    if (typeof b.primaryColor !== 'string' || !HEX_RE.test(b.primaryColor)) errs.push('Marca: cor principal deve ser hexadecimal #RRGGBB.')
    else out.primaryColor = b.primaryColor.toUpperCase()
  }
  if (b.logoUrl !== undefined) {
    if (typeof b.logoUrl !== 'string' || (b.logoUrl !== '' && !isHttpsUrl(b.logoUrl.trim()))) errs.push('Marca: logo deve ser uma URL https (até 500 caracteres).')
    else out.logoUrl = b.logoUrl.trim()
  }
  if (errs.length) throw fail(errs)
  return out
}

export type ParsedSettingsPatch = {
  tags?: string[]
  lostReasons?: string[]
  hideValuesFromAtendente?: boolean
  defaultStaleDays?: number
  branding?: Partial<Branding>
}
export function parseSettingsPatch(body: unknown): ParsedSettingsPatch {
  const b = obj(body)
  const errs: string[] = []
  const out: ParsedSettingsPatch = {}
  const allowed = ['tags', 'lostReasons', 'hideValuesFromAtendente', 'defaultStaleDays', 'branding']
  for (const k of Object.keys(b)) if (!allowed.includes(k)) errs.push(`Campo desconhecido: ${k}.`)
  if (b.tags !== undefined) {
    const t = parseTags(b.tags, 100)
    if (!t) errs.push('Etiquetas: até 100, cada uma com até 30 caracteres.')
    else out.tags = t
  }
  if (b.lostReasons !== undefined) {
    if (!Array.isArray(b.lostReasons) || b.lostReasons.length > 30 || b.lostReasons.some((r) => typeof r !== 'string' || !r.trim() || r.trim().length > 80))
      errs.push('Motivos de perda: até 30, cada um com até 80 caracteres.')
    else {
      const seen = new Set<string>()
      out.lostReasons = (b.lostReasons as string[]).map((r) => r.trim()).filter((r) => (seen.has(normalizeText(r)) ? false : (seen.add(normalizeText(r)), true)))
    }
  }
  if (b.hideValuesFromAtendente !== undefined) {
    if (typeof b.hideValuesFromAtendente !== 'boolean') errs.push('hideValuesFromAtendente deve ser verdadeiro ou falso.')
    else out.hideValuesFromAtendente = b.hideValuesFromAtendente
  }
  if (b.defaultStaleDays !== undefined) {
    if (!Number.isInteger(b.defaultStaleDays) || (b.defaultStaleDays as number) < 1 || (b.defaultStaleDays as number) > 365) errs.push('defaultStaleDays deve ser um inteiro de 1 a 365.')
    else out.defaultStaleDays = b.defaultStaleDays as number
  }
  if (errs.length) throw fail(errs)
  if (b.branding !== undefined) out.branding = parseBranding(b.branding, true)
  return out
}

export function parseRole(v: unknown): Role {
  if (!isRole(v)) throw fail(['Papel deve ser admin, gestor ou atendente.'])
  return v
}

export function parseInvite(body: unknown): { email: string; role: Role } {
  const b = obj(body)
  const email = typeof b.email === 'string' ? normalizeEmail(b.email) : ''
  if (!email || email.length > 120 || !EMAIL_RE.test(email)) throw fail(['E-mail do convite inválido.'])
  return { email, role: parseRole(b.role) }
}

/** v1.5 — aceitar convite: `displayName` opcional (o cliente antigo não manda), mas se vier precisa ser válido. */
export function parseInviteAccept(body: unknown): InviteAcceptInput {
  if (body === undefined || body === null || (typeof body === 'object' && !Array.isArray(body) && Object.keys(body).length === 0)) return {}
  const b = obj(body)
  if (b.displayName === undefined || b.displayName === null) return {}
  if (typeof b.displayName !== 'string' || b.displayName.length > 500) throw fail(['Nome inválido.'])
  const problem = displayNameProblem(b.displayName)
  if (problem) throw fail([problem])
  return { displayName: normalizeDisplayName(b.displayName) }
}

export const PIPELINE_TEMPLATE_NAMES = ['vendas', 'servicos', 'pedidos', 'vazio'] as const
export function parseCompanyCreate(body: unknown): CompanyCreateInput {
  const b = obj(body)
  const errs: string[] = []
  const name = str(b.name, 80)
  if (!name || name.length < 2 || name.length > 80) errs.push('Nome da empresa é obrigatório (2 a 80 caracteres).')
  const email = typeof b.firstAdminEmail === 'string' ? normalizeEmail(b.firstAdminEmail) : ''
  if (!email || email.length > 120 || !EMAIL_RE.test(email)) errs.push('E-mail do primeiro administrador inválido.')
  if (typeof b.pipelineTemplate !== 'string' || !(PIPELINE_TEMPLATE_NAMES as readonly string[]).includes(b.pipelineTemplate))
    errs.push(`Modelo de funil deve ser: ${PIPELINE_TEMPLATE_NAMES.join(', ')}.`)
  if (errs.length) throw fail(errs)
  const branding = b.branding === undefined ? undefined : parseBranding(b.branding, true)
  return { name: name!, firstAdminEmail: email, pipelineTemplate: b.pipelineTemplate as CompanyCreateInput['pipelineTemplate'], ...(branding ? { branding } : {}) }
}
