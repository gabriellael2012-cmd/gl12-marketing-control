/** Aceita o código puro ou o link inteiro do convite (…/convite/CODIGO). */
export function inviteCodeFrom(text: string): string {
  const t = text.trim()
  const m = t.match(/convite\/([^/?#\s]+)/)
  return decodeURIComponent(m ? m[1] : t).trim()
}
