/**
 * Logs do servidor SEM dados pessoais: só nome/código/status do erro e a mensagem com e-mails, telefones e
 * sequências longas de dígitos mascarados. Nunca registra corpo de requisição, token nem documento.
 */
export function redactPII(text: string): string {
  return text
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[e-mail]')
    .replace(/\+?\d[\d\s().-]{7,}\d/g, '[número]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [token]')
}

export function describeError(err: unknown): Record<string, unknown> {
  const e = (typeof err === 'object' && err !== null ? err : { message: String(err) }) as { name?: unknown; code?: unknown; status?: unknown; message?: unknown; stack?: unknown }
  const out: Record<string, unknown> = {}
  if (typeof e.name === 'string') out.name = e.name
  if (typeof e.code === 'string' || typeof e.code === 'number') out.code = e.code
  if (typeof e.status === 'number') out.status = e.status
  if (typeof e.message === 'string') out.message = redactPII(e.message).slice(0, 500)
  if (typeof e.stack === 'string') out.where = e.stack.split('\n').slice(1, 4).map((l) => redactPII(l.trim())).join(' | ')
  return out
}

export function logError(context: string, err: unknown) {
  console.error(`[crm] ${context}`, JSON.stringify(describeError(err)))
}
