import { type FormEvent, useState } from 'react'
import { authErrorMessage } from '../lib/auth-errors'
import { useOnChange } from '../lib/useOnChange'
import { Dialog } from './Dialog'
import { Button, Field, InlineError, Input } from './ui'

/**
 * "Confirme a sua senha" — aberto quando o servidor pede login recente para uma ação sensível
 * (apagar contato, exportar dados, mudar papel, remover membro, alterar marca, criar empresa, sair de todos os aparelhos).
 */
export function ReauthDialog({
  open,
  email,
  reauthenticate,
  onDone,
}: {
  open: boolean
  email: string | null
  reauthenticate: (password: string) => Promise<void>
  onDone: (ok: boolean) => void
}) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  useOnChange(open, () => {
    setPassword('')
    setError(null)
  })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!password) {
      setError('Informe a senha.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await reauthenticate(password)
      onDone(true)
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => onDone(false)}
      title="Confirme a sua senha"
      description="Por segurança, esta ação pede que você confirme a senha de novo."
      size="sm"
      footer={
        <>
          <Button onClick={() => onDone(false)} disabled={busy}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit" form="crm-reauth-form" loading={busy}>
            Confirmar
          </Button>
        </>
      }
    >
      <form id="crm-reauth-form" onSubmit={submit} noValidate className="flex flex-col gap-3">
        {email && <p className="text-[13px] text-muted">Conta: {email}</p>}
        <Field label="Sua senha">{(p) => <Input {...p} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} data-autofocus />}</Field>
        {error && <InlineError>{error}</InlineError>}
      </form>
    </Dialog>
  )
}
