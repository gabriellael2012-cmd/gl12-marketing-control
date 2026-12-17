/**
 * Política de senha do cadastro (só no navegador; o Firebase guarda e confere a senha).
 *   - mínimo de 12 caracteres (e no máximo 128);
 *   - não pode estar numa lista básica de senhas comuns, nem ser uma sequência/repetição óbvia;
 *   - não pode conter a parte do e-mail antes do @.
 * A força mostrada é uma estimativa simples (tamanho + variedade), só para orientar.
 * No dia da publicação, ligue também a política de senha do Firebase Auth (ver docs/CRM_SEGURANCA.md).
 */

export const PASSWORD_MIN = 12
export const PASSWORD_MAX = 128

/** Senhas (e bases de senha) muito usadas. Comparação sem acento, minúsculas e sem números/símbolos no fim. */
const COMMON = new Set([
  '123456', '1234567', '12345678', '123456789', '1234567890', '12345678910', '123123', '111111', '000000', '654321',
  'password', 'passw0rd', 'senha', 'minhasenha', 'senhaforte', 'senhasegura', 'mudar', 'mudarsenha', 'trocar',
  'qwerty', 'qwertyuiop', 'asdfgh', 'asdfghjkl', 'zxcvbnm', 'abc123', 'abcdef', 'abcdefgh', 'abcdefghijkl',
  'iloveyou', 'teamo', 'admin', 'administrador', 'root', 'welcome', 'bemvindo', 'letmein', 'login', 'master',
  'dragon', 'monkey', 'football', 'futebol', 'flamengo', 'corinthians', 'palmeiras', 'saopaulo', 'vasco',
  'brasil', 'brazil', 'gl12', 'gl12studios', 'surgilar', 'crm', 'crmsenha', 'empresa', 'teste', 'test',
  'princess', 'sunshine', 'superman', 'batman', 'starwars', 'jesus', 'deus', 'deuseamor', 'amor', 'familia',
])

const SEQUENCES = ['abcdefghijklmnopqrstuvwxyz', '0123456789', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm']

function normalize(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

/** A senha inteira é um bloco repetido ("abcabcabc…", "aaaaaaaa…") ou um trecho de sequência ("123456789012"). */
function isTrivialPattern(pw: string) {
  const n = normalize(pw)
  if (/^(.{1,4})\1+$/.test(n)) return true
  for (const seq of SEQUENCES) {
    const twice = seq + seq
    const rev = [...twice].reverse().join('')
    if (twice.includes(n) || rev.includes(n)) return true
  }
  return false
}

function isCommon(pw: string) {
  const n = normalize(pw)
  if (COMMON.has(n)) return true
  // "Senha@2024!", "flamengo123456": base comum + números/símbolos no fim ou no começo
  const core = n.replace(/^[^a-z]+|[^a-z]+$/g, '')
  return core.length > 0 && COMMON.has(core)
}

/** Problemas da senha (lista vazia = aceita). Mensagens prontas para mostrar. */
export function passwordProblems(pw: string, email?: string | null): string[] {
  const out: string[] = []
  if (pw.length < PASSWORD_MIN) out.push(`Use pelo menos ${PASSWORD_MIN} caracteres.`)
  if (pw.length > PASSWORD_MAX) out.push(`Use no máximo ${PASSWORD_MAX} caracteres.`)
  if (pw.length >= PASSWORD_MIN && (isCommon(pw) || isTrivialPattern(pw))) out.push('Essa senha é muito comum. Escolha outra.')
  const local = normalize(email ?? '').split('@')[0] ?? ''
  if (local.length >= 4 && normalize(pw).includes(local)) out.push('Não use o seu e-mail na senha.')
  return out
}

export type PasswordStrength = { score: 0 | 1 | 2 | 3 | 4; label: string }

/** Estimativa simples: 0 muito fraca … 4 forte. Senha com problema nunca passa de "fraca". */
export function passwordStrength(pw: string, email?: string | null): PasswordStrength {
  const labels = ['Muito fraca', 'Fraca', 'Razoável', 'Boa', 'Forte'] as const
  if (!pw) return { score: 0, label: labels[0] }
  const classes = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length
  const unique = new Set(pw).size
  let score = 0
  if (pw.length >= PASSWORD_MIN) score++
  if (pw.length >= 16) score++
  if (classes >= 3) score++
  if (unique >= 10 && (pw.length >= 20 || classes === 4)) score++
  if (passwordProblems(pw, email).length) score = Math.min(score, 1)
  const s = Math.max(0, Math.min(4, score)) as PasswordStrength['score']
  return { score: s, label: labels[s] }
}
