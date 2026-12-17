import type { TaskInput } from '@gl12/crm-contract'
import { useMutation } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { useInvalidateCompany, useMembers } from '../api/hooks'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { ymdInSaoPaulo } from '../lib/format'
import { can } from '../lib/permissions'
import { ContactPicker, type PickedContact } from './ContactPicker'
import { Dialog } from './Dialog'
import { useToast } from './toast-context'
import { Button, Field, InlineError, Input, Select } from './ui'
import { useOnChange } from '../lib/useOnChange'
import { memberLabel } from '../lib/member'

/** Converte data (AAAA-MM-DD) + hora (HH:MM) no fuso de São Paulo para ISO UTC. */
function saoPauloToIso(date: string, time: string): string {
  return new Date(`${date}T${time || '09:00'}:00-03:00`).toISOString()
}

export function TaskDialog({ open, onClose, contact, dealId }: { open: boolean; onClose: () => void; contact?: PickedContact | null; dealId?: string }) {
  const { client, user } = useCrmConfig()
  const { role } = useCompany()
  const members = useMembers()
  const toast = useToast()
  const invalidate = useInvalidateCompany()
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(() => ymdInSaoPaulo())
  const [time, setTime] = useState('09:00')
  const [ownerId, setOwnerId] = useState(user.uid)
  const [picked, setPicked] = useState<PickedContact | null>(contact ?? null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useOnChange(open, (isOpen) => {
    if (!isOpen) return
    setTitle('')
    setDate(ymdInSaoPaulo())
    setTime('09:00')
    setOwnerId(user.uid)
    setPicked(contact ?? null)
    setErrors({})
  })

  const create = useMutation({
    mutationFn: (input: TaskInput) => client.tasks.create(input),
    onSuccess: () => {
      void invalidate('tasks')
      void invalidate('dashboard')
      toast.success('Tarefa criada.')
      onClose()
    },
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!title.trim()) errs.title = 'Descreva a tarefa.'
    else if (title.trim().length > 200) errs.title = 'Use até 200 caracteres.'
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errs.date = 'Escolha a data.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    create.mutate({
      title: title.trim(),
      dueAt: saoPauloToIso(date, time),
      ownerId,
      ...(picked ? { contactId: picked.id } : {}),
      ...(dealId ? { dealId } : {}),
    })
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Nova tarefa"
      description="Um lembrete do próximo passo. Nada é enviado ao contato."
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit" form="task-form" loading={create.isPending}>
            Criar tarefa
          </Button>
        </>
      }
    >
      <form id="task-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="O que fazer" required error={errors.title}>
          {(p) => <Input {...p} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Ligar para confirmar a visita" maxLength={200} data-autofocus />}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Data" required error={errors.date}>
            {(p) => <Input {...p} type="date" value={date} onChange={(e) => setDate(e.target.value)} />}
          </Field>
          <Field label="Hora">
            {(p) => <Input {...p} type="time" value={time} onChange={(e) => setTime(e.target.value)} />}
          </Field>
        </div>
        {!contact && (
          <Field label="Contato" optional>
            {(p) => <ContactPicker id={p.id} value={picked} onChange={setPicked} />}
          </Field>
        )}
        <Field label="Responsável">
          {(p) => (
            <Select {...p} value={ownerId} onChange={(e) => setOwnerId(e.target.value)} disabled={!can(role, 'task.assign')}>
              <option value={user.uid}>Você</option>
              {can(role, 'task.assign') &&
                (members.data ?? [])
                  .filter((m) => m.uid !== user.uid)
                  .map((m) => (
                    <option key={m.uid} value={m.uid}>
                      {memberLabel(m, 'Membro')}
                    </option>
                  ))}
            </Select>
          )}
        </Field>
        {create.error && <InlineError>{(create.error as Error).message}</InlineError>}
      </form>
    </Dialog>
  )
}
