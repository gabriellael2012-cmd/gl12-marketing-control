export const INVALID_INVITE_MESSAGE = 'Código de convite inválido.'

/**
 * Aceita o código puro ou o link inteiro do convite (…/convite/CODIGO). Devolve `null` quando o texto não pode
 * ser lido como código (ex.: link com "%" solto, que faria o decodeURIComponent lançar erro).
 */
export function inviteCodeFrom(text: string): string | null {
  const t = text.trim()
  const m = t.match(/convite\/([^/?#\s]+)/)
  try {
    return decodeURIComponent(m ? m[1] : t).trim()
  } catch {
    return null
  }
}
