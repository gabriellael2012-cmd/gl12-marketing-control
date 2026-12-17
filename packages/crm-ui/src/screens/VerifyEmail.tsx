import { useQueryClient } from '@tanstack/react-query'
import { LogOut, MailWarning, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, InlineError } from '../components/ui'
import { useCrmConfig } from '../context/crm-context'
import { BareLayout } from '../layout/AppShell'
import { authErrorMessage } from '../lib/auth-errors'
import { lastVerificationSentAt, markVerificationSent, VERIFY_RESEND_COOLDOWN_SEC } from '../lib/session-security'
import { useNow } from '../lib/useNow'

/**
 * O servidor recusou a conta porque o e-mail ainda não foi confirmado (403 code 'email_not_verified').
 * O CRM fica bloqueado até a confirmação: reenviar o link (com espera mínima) e "Já confirmei".
 */
export function VerifyEmailScreen() {
  const { user, emailVerification, signOut } = useCrmConfig()
  const qc = useQueryClient()
  const now = useNow(1000)
  const [sentAt, setSentAt] = useState(() => lastVerificationSentAt(user.uid))
  const [busy, setBusy] = useState<'send' | 'check' | null>(null)
  const [msg, setMsg] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  const wait = sentAt ? Math.max(0, VERIFY_RESEND_COOLDOWN_SEC - Math.floor((now - sentAt) / 1000)) : 0

  const resend = async () => {
    if (!emailVerification || wait > 0) return
    setBusy('send')
    setMsg(null)
    try {
      await emailVerification.send()
      const t = Date.now()
      markVerificationSent(user.uid, t)
      setSentAt(t)
      setMsg({ tone: 'ok', text: 'Enviamos um novo link. Confira a caixa de entrada e o spam.' })
    } catch (err) {
      setMsg({ tone: 'error', text: authErrorMessage(err) })
    } finally {
      setBusy(null)
    }
  }

  const check = async () => {
    if (!emailVerification) return
    setBusy('check')
    setMsg(null)
    try {
      const ok = await emailVerification.refresh()
      if (ok) {
        await qc.invalidateQueries()
        return
      }
      setMsg({ tone: 'error', text: 'Ainda não aparece como confirmado. Abra o link do e-mail e tente de novo.' })
    } catch (err) {
      setMsg({ tone: 'error', text: authErrorMessage(err) })
    } finally {
      setBusy(null)
    }
  }

  return (
    <BareLayout>
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-warning-soft text-warning">
            <MailWarning className="size-5" aria-hidden />
          </span>
          <h1 className="text-lg font-semibold text-fg">Confirme o seu e-mail</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Enviamos um link de confirmação para <strong className="font-medium text-fg">{user.email ?? 'o seu e-mail'}</strong>. Abra o link e depois
            volte aqui. Até confirmar, o CRM fica bloqueado para esta conta.
          </p>
        </div>
        {msg &&
          (msg.tone === 'error' ? (
            <div className="mt-4">
              <InlineError>{msg.text}</InlineError>
            </div>
          ) : (
            <p role="status" className="mt-4 rounded-lg border border-line bg-sunken px-3 py-2 text-[13px] text-fg">
              {msg.text}
            </p>
          ))}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button variant="primary" onClick={() => void check()} loading={busy === 'check'} disabled={!emailVerification}>
            Já confirmei
          </Button>
          <Button icon={<RefreshCw className="size-4" aria-hidden />} onClick={() => void resend()} loading={busy === 'send'} disabled={!emailVerification || wait > 0}>
            {wait > 0 ? `Reenviar em ${wait} s` : 'Reenviar e-mail'}
          </Button>
          <Button variant="ghost" icon={<LogOut className="size-4" aria-hidden />} onClick={() => void signOut()}>
            Sair
          </Button>
        </div>
      </Card>
    </BareLayout>
  )
}
