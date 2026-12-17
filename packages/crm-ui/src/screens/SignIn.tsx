import { Eye, EyeOff, Moon, Sun } from 'lucide-react'
import { type FormEvent, type ReactNode, useState } from 'react'
import { Button, Field, IconButton, InlineError, Input } from '../components/ui'
import { useColorScheme } from '../lib/theme'

/** Mensagens em português para os códigos de erro do Firebase Auth (sem importar o Firebase aqui). */
export function authErrorMessage(err: unknown): string {
  const code = typeof err === 'object' && err && 'code' in err ? String((err as { code: unknown }).code) : ''
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
      return 'E-mail ou senha incorretos.'
    case 'auth/invalid-email':
      return 'E-mail inválido.'
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.'
    case 'auth/network-request-failed':
      return 'Sem conexão. Verifique a internet e tente de novo.'
    case 'auth/email-already-in-use':
      return 'Já existe uma conta com este e-mail. Entre com a sua senha.'
    case 'auth/weak-password':
      return 'Senha fraca: use pelo menos 8 caracteres.'
    case 'auth/user-disabled':
      return 'Esta conta foi desativada.'
    default:
      return 'Não foi possível entrar. Confira o e-mail e a senha.'
  }
}

/**
 * Tela de entrada (e-mail e senha). Quem chama faz o login de verdade (Firebase Auth);
 * `onSignUp` (opcional) habilita "Criar conta" — usado para aceitar convites na edição universal.
 */
export function SignInScreen({
  title,
  subtitle,
  mark,
  onSignIn,
  onSignUp,
  initialMode = 'signin',
  footer,
}: {
  title: string
  subtitle?: ReactNode
  mark?: ReactNode
  onSignIn: (email: string, password: string) => Promise<void>
  onSignUp?: (email: string, password: string) => Promise<void>
  initialMode?: 'signin' | 'signup'
  footer?: ReactNode
}) {
  const theme = useColorScheme()
  const [mode, setMode] = useState<'signin' | 'signup'>(onSignUp ? initialMode : 'signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErr, setFieldErr] = useState<{ email?: string; password?: string }>({})
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const fe: typeof fieldErr = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) fe.email = 'Informe um e-mail válido.'
    if (!password) fe.password = 'Informe a senha.'
    else if (mode === 'signup' && password.length < 8) fe.password = 'Use pelo menos 8 caracteres.'
    setFieldErr(fe)
    if (Object.keys(fe).length) return
    setError(null)
    setBusy(true)
    try {
      if (mode === 'signup' && onSignUp) await onSignUp(email.trim(), password)
      else await onSignIn(email.trim(), password)
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-bg px-4 py-10 text-fg">
      <IconButton label={theme.dark ? 'Mudar para tema claro' : 'Mudar para tema escuro'} className="absolute top-3 right-3" onClick={() => theme.setPref(theme.dark ? 'light' : 'dark')}>
        {theme.dark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
      </IconButton>
      <div className="w-full max-w-[380px]">
        <div className="mb-8 flex flex-col items-center text-center">
          {mark}
          <h1 className="mt-4 text-xl font-semibold tracking-tight">{mode === 'signup' ? 'Criar conta' : title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
        </div>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 shadow-subtle sm:p-7">
          <Field label="E-mail" error={fieldErr.email}>
            {(p) => <Input {...p} type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />}
          </Field>
          <Field label="Senha" error={fieldErr.password} hint={mode === 'signup' ? 'Pelo menos 8 caracteres.' : undefined}>
            {(p) => (
              <div className="relative">
                <Input {...p} type={show ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} className="pr-10" />
                <IconButton label={show ? 'Esconder senha' : 'Mostrar senha'} size="sm" className="absolute top-1/2 right-1 -translate-y-1/2" onClick={() => setShow((s) => !s)}>
                  {show ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                </IconButton>
              </div>
            )}
          </Field>
          {error && <InlineError>{error}</InlineError>}
          <Button type="submit" variant="primary" size="lg" loading={busy} className="mt-1 w-full">
            {mode === 'signup' ? 'Criar conta' : busy ? 'Entrando…' : 'Entrar'}
          </Button>
          {onSignUp && (
            <p className="text-center text-[13px] text-muted">
              {mode === 'signup' ? 'Já tem conta?' : 'Recebeu um convite e ainda não tem conta?'}{' '}
              <button type="button" className="font-medium text-accent-text hover:underline" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError(null); setFieldErr({}) }}>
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
