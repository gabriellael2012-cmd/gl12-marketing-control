import { displayNameProblem, DISPLAY_NAME_MAX, normalizeDisplayName } from '@gl12/crm-contract'
import { Eye, EyeOff, MailCheck, Moon, Sun } from 'lucide-react'
import { type FormEvent, type ReactNode, useState } from 'react'
import { Button, Field, IconButton, InlineError, Input } from '../components/ui'
import { authErrorMessage, isNetworkAuthError } from '../lib/auth-errors'
import { cx } from '../lib/cx'
import { PASSWORD_MIN, passwordProblems, passwordStrength } from '../lib/password'
import { useColorScheme } from '../lib/theme'

type Mode = 'signin' | 'signup' | 'reset'

/** Mensagem neutra do "esqueci minha senha": não revela se o e-mail tem conta. */
export const RESET_NEUTRAL_MESSAGE = 'Se houver uma conta com esse e-mail, enviamos um link para criar uma nova senha. Confira também a caixa de spam.'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Barra de força da senha (estimativa simples; a regra que vale é `passwordProblems`). */
export function PasswordStrengthMeter({ password, email }: { password: string; email?: string }) {
  const s = passwordStrength(password, email)
  const tone = ['bg-danger', 'bg-danger', 'bg-warning', 'bg-success', 'bg-success'][s.score]
  return (
    <div className="flex items-center gap-2" aria-live="polite">
      <div className="flex flex-1 gap-1" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={cx('h-1.5 flex-1 rounded-full', password && i <= Math.max(1, s.score) ? tone : 'bg-line')} />
        ))}
      </div>
      <span className="text-[12px] text-muted" data-testid="password-strength">
        {password ? `Força: ${s.label}` : ''}
      </span>
    </div>
  )
}

/**
 * Tela de entrada (e-mail e senha). Quem chama faz o login de verdade (Firebase Auth).
 *   - `onSignUp` (opcional) habilita "Criar conta" — usado para aceitar convites. Pede "Seu nome" (obrigatório,
 *     validado; vira o displayName) e exige senha forte (mín. 12 caracteres, fora da lista de senhas comuns).
 *   - `onResetPassword` (opcional) habilita "Esqueci minha senha", com resposta sempre neutra.
 *   - `notice`: aviso no topo (ex.: sessão encerrada por inatividade).
 */
export function SignInScreen({
  title,
  subtitle,
  mark,
  onSignIn,
  onSignUp,
  onResetPassword,
  initialMode = 'signin',
  notice,
  footer,
}: {
  title: string
  subtitle?: ReactNode
  mark?: ReactNode
  onSignIn: (email: string, password: string) => Promise<void>
  onSignUp?: (email: string, password: string, displayName: string) => Promise<void>
  onResetPassword?: (email: string) => Promise<void>
  initialMode?: 'signin' | 'signup'
  notice?: ReactNode
  footer?: ReactNode
}) {
  const theme = useColorScheme()
  const [mode, setMode] = useState<Mode>(onSignUp ? initialMode : 'signin')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resetSent, setResetSent] = useState(false)
  const [fieldErr, setFieldErr] = useState<{ name?: string; email?: string; password?: string; confirm?: string }>({})
  const [busy, setBusy] = useState(false)

  const go = (m: Mode) => {
    setMode(m)
    setError(null)
    setFieldErr({})
    setResetSent(false)
    setPassword('')
    setConfirm('')
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const fe: typeof fieldErr = {}
    const mail = email.trim()
    if (mode === 'signup') {
      const problem = displayNameProblem(name)
      if (problem) fe.name = problem
    }
    if (!EMAIL_RE.test(mail)) fe.email = 'Informe um e-mail válido.'
    if (mode !== 'reset') {
      if (!password) fe.password = 'Informe a senha.'
      else if (mode === 'signup') {
        const problems = passwordProblems(password, mail)
        if (problems.length) fe.password = problems.join(' ')
        else if (confirm !== password) fe.confirm = 'As senhas não são iguais.'
      }
    }
    setFieldErr(fe)
    if (Object.keys(fe).length) return
    setError(null)
    setBusy(true)
    try {
      if (mode === 'reset' && onResetPassword) {
        try {
          await onResetPassword(mail)
        } catch (err) {
          // Neutro: "conta não existe" e afins dão a mesma resposta. Só falha de rede é mostrada.
          if (isNetworkAuthError(err)) throw err
        }
        setResetSent(true)
      } else if (mode === 'signup' && onSignUp) await onSignUp(mail, password, normalizeDisplayName(name))
      else await onSignIn(mail, password)
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const heading = mode === 'signup' ? 'Criar conta' : mode === 'reset' ? 'Criar nova senha' : title

  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-bg px-4 py-10 text-fg">
      <IconButton label={theme.dark ? 'Mudar para tema claro' : 'Mudar para tema escuro'} className="absolute top-3 right-3" onClick={() => theme.setPref(theme.dark ? 'light' : 'dark')}>
        {theme.dark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
      </IconButton>
      <div className="w-full max-w-[380px]">
        <div className="mb-8 flex flex-col items-center text-center">
          {mark}
          <h1 className="mt-4 text-xl font-semibold tracking-tight">{heading}</h1>
          {mode === 'reset' ? (
            <p className="mt-1.5 text-sm text-muted">Informe o e-mail da conta. Se ele estiver cadastrado, você recebe um link.</p>
          ) : (
            subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
          )}
        </div>
        {notice && mode === 'signin' && (
          <div role="status" className="mb-4 rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-fg">
            {notice}
          </div>
        )}
        <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 shadow-subtle sm:p-7">
          {mode === 'signup' && (
            <Field label="Seu nome" required error={fieldErr.name} hint="É assim que a equipe vai ver você no CRM.">
              {(p) => <Input {...p} autoComplete="name" maxLength={DISPLAY_NAME_MAX + 20} value={name} onChange={(e) => setName(e.target.value)} autoFocus />}
            </Field>
          )}
          <Field label="E-mail" error={fieldErr.email}>
            {(p) => <Input {...p} type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus={mode !== 'signup'} />}
          </Field>
          {mode !== 'reset' && (
            <Field label="Senha" error={fieldErr.password} hint={mode === 'signup' ? `Pelo menos ${PASSWORD_MIN} caracteres. Uma frase com palavras soltas é fácil de lembrar e difícil de adivinhar.` : undefined}>
              {(p) => (
                <div className="relative">
                  <Input {...p} type={show ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} maxLength={200} value={password} onChange={(e) => setPassword(e.target.value)} className="pr-10" />
                  <IconButton label={show ? 'Esconder senha' : 'Mostrar senha'} size="sm" className="absolute top-1/2 right-1 -translate-y-1/2" onClick={() => setShow((s) => !s)}>
                    {show ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                  </IconButton>
                </div>
              )}
            </Field>
          )}
          {mode === 'signup' && (
            <>
              <PasswordStrengthMeter password={password} email={email.trim()} />
              <Field label="Repita a senha" error={fieldErr.confirm}>
                {(p) => <Input {...p} type={show ? 'text' : 'password'} autoComplete="new-password" maxLength={200} value={confirm} onChange={(e) => setConfirm(e.target.value)} />}
              </Field>
            </>
          )}
          {error && <InlineError>{error}</InlineError>}
          {mode === 'reset' && resetSent && (
            <p role="status" className="flex items-start gap-2 rounded-lg border border-line bg-sunken px-3 py-2 text-[13px] text-fg">
              <MailCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
              <span>{RESET_NEUTRAL_MESSAGE}</span>
            </p>
          )}
          <Button type="submit" variant="primary" size="lg" loading={busy} className="mt-1 w-full">
            {mode === 'signup' ? 'Criar conta' : mode === 'reset' ? (resetSent ? 'Enviar de novo' : 'Enviar link') : busy ? 'Entrando…' : 'Entrar'}
          </Button>
          {mode === 'signin' && onResetPassword && (
            <button type="button" className="self-center text-[13px] font-medium text-accent-text hover:underline" onClick={() => go('reset')}>
              Esqueci minha senha
            </button>
          )}
          {mode === 'reset' && (
            <button type="button" className="self-center text-[13px] font-medium text-accent-text hover:underline" onClick={() => go('signin')}>
              Voltar para entrar
            </button>
          )}
          {onSignUp && mode !== 'reset' && (
            <p className="text-center text-[13px] text-muted">
              {mode === 'signup' ? 'Já tem conta?' : 'Recebeu um convite e ainda não tem conta?'}{' '}
              <button type="button" className="font-medium text-accent-text hover:underline" onClick={() => go(mode === 'signup' ? 'signin' : 'signup')}>
                {mode === 'signup' ? 'Entrar' : 'Criar conta'}
              </button>
            </p>
          )}
        </form>
        {footer && <div className="mt-6 text-center text-[12px] text-muted">{footer}</div>}
      </div>
    </main>
  )
}
