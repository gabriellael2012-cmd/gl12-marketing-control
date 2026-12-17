// Datas: tudo é gravado em ISO 8601 UTC. "Hoje" é calculado no fuso America/Sao_Paulo.
export const BUSINESS_TZ = 'America/Sao_Paulo'
export const DAY_MS = 24 * 60 * 60 * 1000

const offsetFmt = new Intl.DateTimeFormat('en-US', { timeZone: BUSINESS_TZ, timeZoneName: 'longOffset' })

/** Diferença (minutos) entre o horário de São Paulo e UTC naquele instante (ex.: -180). */
export function tzOffsetMinutes(at: Date): number {
  const name = offsetFmt.formatToParts(at).find((p) => p.type === 'timeZoneName')?.value ?? 'GMT'
  const m = /GMT([+-])(\d{2}):(\d{2})/.exec(name)
  if (!m) return 0
  const v = Number(m[2]) * 60 + Number(m[3])
  return m[1] === '-' ? -v : v
}

/** Início (00:00 em São Paulo) e fim (00:00 do dia seguinte) do dia de `now`, como instantes UTC. */
export function businessDayBounds(now: Date): { start: Date; end: Date } {
  const off = tzOffsetMinutes(now)
  const local = new Date(now.getTime() + off * 60_000)
  local.setUTCHours(0, 0, 0, 0)
  const start = new Date(local.getTime() - off * 60_000)
  const nextLocal = new Date(local.getTime() + DAY_MS)
  // recalcula o deslocamento no fim do dia (só faz diferença em dia de troca de horário de verão)
  const end = new Date(nextLocal.getTime() - tzOffsetMinutes(new Date(nextLocal.getTime() - off * 60_000)) * 60_000)
  return { start, end }
}

export const iso = (d: Date) => d.toISOString()
export const daysAgo = (now: Date, days: number) => new Date(now.getTime() - days * DAY_MS)

/** Valida ISO 8601 com data e hora (o que `Date.parse` entende e tem o formato AAAA-MM-DDTHH:MM). */
export function parseIsoDateTime(v: unknown): Date | null {
  if (typeof v !== 'string' || v.length > 40 || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) return null
  const t = Date.parse(v)
  return Number.isNaN(t) ? null : new Date(t)
}

/** AAAA-MM-DD que existe no calendário. */
export function isValidDay(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}
