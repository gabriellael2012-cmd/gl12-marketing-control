import { type FormEvent, useState } from 'react'
import { useSettings } from '../api/hooks'
import { useOnChange } from '../lib/useOnChange'
import { Dialog } from './Dialog'
import { Button, Field, Select, Textarea } from './ui'

const OTHER = '__outro__'

/** Mover para uma etapa "perdido" exige motivo (lista da empresa ou texto livre). */
export function LostReasonDialog({ open, onClose, onConfirm, dealTitle, stageName }: { open: boolean; onClose: () => void; onConfirm: (reason: string) => void; dealTitle: string; stageName: string }) {
  const settings = useSettings()
  const reasons = settings.data?.lostReasons ?? []
  const [choice, setChoice] = useState('')
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)

  useOnChange(open, (isOpen) => {
    if (!isOpen) return
    setChoice('')
    setText('')
    setError(null)
  })

  const useFree = !reasons.length || choice === OTHER
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const reason = useFree ? text.trim() : choice
    if (!reason) {
      setError('Informe o motivo da perda.')
      return
    }
    if (reason.length > 200) {
      setError('Use até 200 caracteres.')
      return
    }
    onConfirm(reason)
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="sm"
      title={`Mover para “${stageName}”`}
      description={`Por que “${dealTitle}” foi perdido? O motivo ajuda a entender o funil.`}
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit" form="lost-form">
            Marcar como perdido
          </Button>
        </>
      }
    >
      <form id="lost-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        {reasons.length > 0 && (
          <Field label="Motivo" required error={!useFree ? (error ?? undefined) : undefined}>
            {(p) => (
              <Select {...p} value={choice} onChange={(e) => { setChoice(e.target.value); setError(null) }} data-autofocus>
                <option value="">Escolha…</option>
                {reasons.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
                <option value={OTHER}>Outro motivo…</option>
              </Select>
            )}
          </Field>
        )}
        {useFree && (
          <Field label={reasons.length ? 'Descreva o motivo' : 'Motivo'} required error={error ?? undefined}>
            {(p) => <Textarea {...p} value={text} onChange={(e) => { setText(e.target.value); setError(null) }} rows={2} maxLength={200} data-autofocus={!reasons.length || undefined} />}
          </Field>
        )}
      </form>
    </Dialog>
  )
}
