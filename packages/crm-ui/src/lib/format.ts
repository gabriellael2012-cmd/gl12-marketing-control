/** Formatação pt-BR (datas no fuso de São Paulo, moeda em R$, telefone brasileiro). */

const TZ = 'America/Sao_Paulo'
const DAY = 86_400_000

const moneyFmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const moneyCompactFmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact', maximumFractionDigits: 1 })
const intFmt = new Intl.NumberFormat('pt-BR')
const dateFmt = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, day: '2-digit', month: 'short', year: 'numeric' })
const dateShortFmt = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, day: '2-digit', month: 'short' })
const dateTimeFmt = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const timeFmt = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })
const ymdFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })

const clean = (s: string) => s.replace(/\./g, '').replace(/\s+de\s+/g, ' ')

/** Centavos → "R$ 1.234,56". `undefined` → "—". */
export function formatMoney(cents: number | undefined | null, opts: { compact?: boolean } = {}): string {
  if (cents === undefined || cents === null || Number.isNaN(cents)) return '—'
  const v = cents / 100
  return (opts.compact && Math.abs(v) >= 10_000 ? moneyCompactFmt : moneyFmt).format(v)
}

/** "1.234,56" | "1234.56" | "R$ 1.234" → centavos. Vazio → undefined. Inválido → NaN. */
export function parseMoneyToCents(input: string): number | undefined {
  const s = input.replace(/R\$|\s/g, '').trim()
  if (!s) return undefined
  let normalized = s
  if (s.includes(',')) normalized = s.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) normalized = s.replace(/\./g, '')
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return Number.NaN
  return Math.round(Number(normalized) * 100)
}

/** Centavos → texto editável ("1234,50"). */
export function centsToInput(cents: number | undefined): string {
  if (cents === undefined) return ''
  return (cents / 100).toFixed(2).replace('.', ',')
}

export const formatInt = (n: number) => intFmt.format(n)

function toDate(iso: string | Date): Date | null {
  const d = typeof iso === 'string' ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T12:00:00-03:00` : iso) : iso
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDate(iso: string | undefined | null): string {
  if (!iso) return '—'
  const d = toDate(iso)
  return d ? clean(dateFmt.format(d)) : '—'
}
export function formatDateShort(iso: string | undefined | null): string {
  if (!iso) return '—'
  const d = toDate(iso)
  return d ? clean(dateShortFmt.format(d)) : '—'
}
export function formatDateTime(iso: string | undefined | null): string {
  if (!iso) return '—'
  const d = toDate(iso)
  return d ? clean(dateTimeFmt.format(d)).replace(',', ' às') : '—'
}
export function formatTime(iso: string): string {
  const d = toDate(iso)
  return d ? timeFmt.format(d) : ''
}

/** AAAA-MM-DD da data no fuso de São Paulo. */
export function ymdInSaoPaulo(d: Date = new Date()): string {
  return ymdFmt.format(d)
}

/** Diferença em dias de calendário (São Paulo) entre hoje e a data: 0 = hoje, 1 = ontem, -1 = amanhã. */
export function calendarDaysAgo(iso: string, now: Date = new Date()): number {
  const d = toDate(iso)
  if (!d) return 0
  const a = Date.parse(`${ymdInSaoPaulo(now)}T00:00:00Z`)
  const b = Date.parse(`${ymdInSaoPaulo(d)}T00:00:00Z`)
  return Math.round((a - b) / DAY)
}

/** Dias inteiros desde a data (para "parado há X dias"). */
export function daysSince(iso: string, now: Date = new Date()): number {
  const d = toDate(iso)
  if (!d) return 0
  return Math.max(0, Math.floor((now.getTime() - d.getTime()) / DAY))
}

export function formatRelative(iso: string | undefined | null, now: Date = new Date()): string {
  if (!iso) return '—'
  const d = toDate(iso)
  if (!d) return '—'
  const diff = now.getTime() - d.getTime()
  const days = calendarDaysAgo(iso, now)
  if (diff >= 0 && diff < 60_000) return 'agora'
  if (diff >= 0 && diff < 3_600_000) return `há ${Math.floor(diff / 60_000)} min`
  if (days === 0) return diff >= 0 ? `hoje, ${formatTime(iso)}` : `hoje, ${formatTime(iso)}`
  if (days === 1) return `ontem, ${formatTime(iso)}`
  if (days === -1) return `amanhã, ${formatTime(iso)}`
  if (days > 1 && days < 7) return `há ${days} dias`
  if (days < -1 && days > -7) return `em ${-days} dias`
  return formatDate(iso)
}

/** Descrição curta de vencimento: "Atrasada 2 dias", "Hoje", "Amanhã", "12 jan". */
export function formatDue(iso: string, now: Date = new Date()): { label: string; tone: 'danger' | 'warning' | 'neutral' } {
  const days = calendarDaysAgo(iso, now)
  if (days > 0) return { label: days === 1 ? 'Venceu ontem' : `Atrasada ${days} dias`, tone: 'danger' }
  if (days === 0) return { label: `Hoje, ${formatTime(iso)}`, tone: 'warning' }
  if (days === -1) return { label: `Amanhã, ${formatTime(iso)}`, tone: 'neutral' }
  return { label: formatDateShort(iso), tone: 'neutral' }
}

/** Só dígitos → "+55 (11) 91234-5678". */
export function formatPhone(digits: string | undefined | null): string {
  if (!digits) return ''
  const d = digits.replace(/\D/g, '')
  const br = d.startsWith('55') && (d.length === 12 || d.length === 13) ? d.slice(2) : d.length === 10 || d.length === 11 ? d : null
  if (br) {
    const ddd = br.slice(0, 2)
    const rest = br.slice(2)
    const cut = rest.length === 9 ? 5 : 4
    return `+55 (${ddd}) ${rest.slice(0, cut)}-${rest.slice(cut)}`
  }
  return `+${d}`
}

/** Mesma regra do servidor: número BR sem DDI (10/11 dígitos) recebe 55. */
export function normalizePhone(s: string): string {
  const d = s.replace(/\D/g, '')
  return d.length === 10 || d.length === 11 ? `55${d}` : d
}

/** Link wa.me que só ABRE o WhatsApp com o texto pronto. Quem envia é a pessoa. */
export function whatsappLink(phoneDigits: string, text: string): string | null {
  const d = phoneDigits.replace(/\D/g, '')
  if (d.length < 10) return null
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

export function initials(name: string | null | undefined): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  const first = parts[0]![0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]![0] ?? '') : ''
  return (first + last).toUpperCase()
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name

export function plural(n: number, one: string, many: string): string {
  return `${formatInt(n)} ${n === 1 ? one : many}`
}

/** Normaliza texto para comparação (sem acento, minúsculo). */
export const normalizeText = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
