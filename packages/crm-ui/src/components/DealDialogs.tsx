import type { Deal, DealInput, DealPatch, Pipeline } from '@gl12/crm-contract'
import { useMutation, useQuery } from '@tanstack/react-query'
import { CalendarClock, ChevronRight, Trash2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { keys, useCid, useInvalidateCompany, useMemberName, useMembers, usePipelines, useSettings } from '../api/hooks'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { centsToInput, daysSince, formatDate, formatDateTime, formatMoney, parseMoneyToCents } from '../lib/format'
import { can, canSeeValues } from '../lib/permissions'
import { defaultPipeline, firstOpenStage, STAGE_KIND_LABELS } from '../lib/pipeline'
import { ContactPicker, type PickedContact } from './ContactPicker'
import { ConfirmDialog, Dialog, Sheet } from './Dialog'
import { useToast } from './toast-context'
import { Badge, Button, ErrorState, Field, InlineError, Input, Select, Skeleton } from './ui'
import { useOnChange } from '../lib/useOnChange'
import { memberLabel } from '../lib/member'

type DealFormValues = { title: string; value: string; productInterest: string; expectedCloseDate: string; ownerId: string }

function validateDeal(v: DealFormValues): Record<string, string> {
  const e: Record<string, string> = {}
  if (!v.title.trim()) e.title = 'Dê um título ao negócio.'
  else if (v.title.trim().length > 120) e.title = 'Use até 120 caracteres.'
  const cents = parseMoneyToCents(v.value)
  if (cents !== undefined && (Number.isNaN(cents) || cents < 0)) e.value = 'Valor inválido. Ex.: 1.500,00'
  if (v.productInterest.trim().length > 120) e.productInterest = 'Use até 120 caracteres.'
  return e
}

function DealFields({ v, set, errors, showValue }: { v: DealFormValues; set: (k: keyof DealFormValues, val: string) => void; errors: Record<string, string>; showValue: boolean }) {
  const { user } = useCrmConfig()
  const { role } = useCompany()
  const members = useMembers()
  return (
    <>
      <Field label="Título" required error={errors.title}>
        {(p) => <Input {...p} value={v.title} onChange={(e) => set('title', e.target.value)} maxLength={120} placeholder="Ex.: Site institucional" />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        {showValue && (
          <Field label="Valor (R$)" optional error={errors.value} hint="Só se foi informado pelo cliente.">
            {(p) => <Input {...p} inputMode="decimal" value={v.value} onChange={(e) => set('value', e.target.value)} placeholder="0,00" className="tabular" />}
          </Field>
        )}
        <Field label="Previsão de fechamento" optional>
          {(p) => <Input {...p} type="date" value={v.expectedCloseDate} onChange={(e) => set('expectedCloseDate', e.target.value)} />}
        </Field>
      </div>
      <Field label="Produto ou serviço de interesse" optional error={errors.productInterest}>
        {(p) => <Input {...p} value={v.productInterest} onChange={(e) => set('productInterest', e.target.value)} maxLength={120} />}
      </Field>
      <Field label="Responsável">
        {(p) => (
          <Select {...p} value={v.ownerId} onChange={(e) => set('ownerId', e.target.value)} disabled={!can(role, 'deal.assign')}>
            <option value="">Sem responsável</option>
            <option value={user.uid}>Você</option>
            {can(role, 'deal.assign') &&
              (members.data ?? [])
                .filter((m) => m.uid !== user.uid)
                .map((m) => (
                  <option key={m.uid} value={m.uid}>
                    {memberLabel(m, 'Membro')}
                  </option>
                ))}
            {v.ownerId && v.ownerId !== user.uid && !(members.data ?? []).some((m) => m.uid === v.ownerId) && <option value={v.ownerId}>Outro membro</option>}
          </Select>
        )}
      </Field>
    </>
  )
}

/** Novo negócio — com contato fixo (tela do contato) ou escolhendo um (funil). */
export function NewDealDialog({ open, onClose, contact, pipelineId, stageId }: { open: boolean; onClose: () => void; contact?: PickedContact; pipelineId?: string; stageId?: string }) {
  const { client, user } = useCrmConfig()
  const { role } = useCompany()
  const pipelines = usePipelines()
  const settings = useSettings()
  const toast = useToast()
  const invalidate = useInvalidateCompany()
  const [v, setV] = useState<DealFormValues>({ title: '', value: '', productInterest: '', expectedCloseDate: '', ownerId: user.uid })
  const [picked, setPicked] = useState<PickedContact | null>(contact ?? null)
  const [pid, setPid] = useState(pipelineId ?? '')
  const [sid, setSid] = useState(stageId ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useOnChange(open, (isOpen) => {
    if (!isOpen) return
    setV({ title: '', value: '', productInterest: '', expectedCloseDate: '', ownerId: user.uid })
    setPicked(contact ?? null)
    setErrors({})
    setPid(pipelineId ?? '')
    setSid(stageId ?? '')
  })

  const pipeline: Pipeline | undefined = pipelines.data?.find((p) => p.id === pid) ?? defaultPipeline(pipelines.data)
  const stage = pipeline?.stages.find((s) => s.id === sid) ?? firstOpenStage(pipeline)
  const showValue = canSeeValues(role, settings.data)

  const create = useMutation({
    mutationFn: (input: DealInput) => client.deals.create(input),
    onSuccess: (d) => {
      void invalidate('deals')
      void invalidate('dashboard')
      toast.success(`Negócio “${d.title}” criado.`)
      onClose()
    },
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs = validateDeal(v)
    if (!picked) errs.contact = 'Escolha o contato do negócio.'
    if (!pipeline) errs.pipeline = 'Nenhum funil configurado.'
    setErrors(errs)
    if (Object.keys(errs).length || !picked || !pipeline) return
    const cents = parseMoneyToCents(v.value)
    create.mutate({
      contactId: picked.id,
      pipelineId: pipeline.id,
      ...(stage ? { stageId: stage.id } : {}),
      title: v.title.trim(),
      ...(cents !== undefined ? { valueCents: cents } : {}),
      ...(v.productInterest.trim() ? { productInterest: v.productInterest.trim() } : {}),
      ...(v.expectedCloseDate ? { expectedCloseDate: v.expectedCloseDate } : {}),
      ownerId: v.ownerId,
    })
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Novo negócio"
      description="Uma oportunidade de venda ligada a um contato."
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit" form="deal-form" loading={create.isPending} disabled={pipelines.isPending}>
            Criar negócio
          </Button>
        </>
      }
    >
      <form id="deal-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        {!contact && (
          <Field label="Contato" required error={errors.contact}>
            {(p) => <ContactPicker id={p.id} value={picked} onChange={setPicked} invalid={p.invalid} describedBy={p['aria-describedby']} />}
          </Field>
        )}
        {pipelines.data && pipelines.data.length > 1 && (
          <Field label="Funil">
            {(p) => (
              <Select {...p} value={pipeline?.id ?? ''} onChange={(e) => { setPid(e.target.value); setSid('') }}>
                {pipelines.data!.map((pl) => (
                  <option key={pl.id} value={pl.id}>
                    {pl.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}
        {pipeline && (
          <Field label="Etapa inicial" error={errors.pipeline}>
            {(p) => (
              <Select {...p} value={stage?.id ?? ''} onChange={(e) => setSid(e.target.value)}>
                {pipeline.stages
                  .filter((s) => s.kind === 'open')
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </Select>
            )}
          </Field>
        )}
        {pipelines.data && !pipelines.data.length && <InlineError>Nenhum funil configurado nesta empresa. Um administrador pode criar em Configurações → Funil.</InlineError>}
        <DealFields v={v} set={(k, val) => setV((p) => ({ ...p, [k]: val }))} errors={errors} showValue={showValue} />
        {create.error && <InlineError>{(create.error as Error).message}</InlineError>}
      </form>
    </Dialog>
  )
}

/** Painel lateral do negócio: ver, editar, mudar de etapa, apagar (admin). */
export function DealSheet({ dealId, onClose, onMove }: { dealId: string | null; onClose: () => void; onMove?: (deal: Deal, stageId: string) => void }) {
  const { client, path } = useCrmConfig()
  const { role } = useCompany()
  const cid = useCid()
  const pipelines = usePipelines()
  const settings = useSettings()
  const memberName = useMemberName()
  const toast = useToast()
  const invalidate = useInvalidateCompany()
  const deal = useQuery({ queryKey: keys.deal(cid, dealId ?? ''), queryFn: () => client.deals.get(dealId!), enabled: Boolean(dealId) })
  const [editing, setEditing] = useState(false)
  const [v, setV] = useState<DealFormValues>({ title: '', value: '', productInterest: '', expectedCloseDate: '', ownerId: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [confirmDelete, setConfirmDelete] = useState(false)
  const showValue = canSeeValues(role, settings.data)

  useOnChange(dealId, () => setEditing(false))

  const startEdit = (d: Deal) => {
    setV({ title: d.title, value: centsToInput(d.valueCents), productInterest: d.productInterest ?? '', expectedCloseDate: d.expectedCloseDate ?? '', ownerId: d.ownerId })
    setErrors({})
    setEditing(true)
  }

  const save = useMutation({
    mutationFn: (patch: DealPatch) => client.deals.update(dealId!, patch),
    onSuccess: () => {
      void invalidate('deals')
      void invalidate('deal', dealId!)
      void invalidate('dashboard')
      toast.success('Negócio atualizado.')
      setEditing(false)
    },
  })
  const remove = useMutation({
    mutationFn: () => client.deals.remove(dealId!),
    onSuccess: () => {
      void invalidate('deals')
      void invalidate('dashboard')
      toast.success('Negócio apagado.')
      setConfirmDelete(false)
      onClose()
    },
  })

  const d = deal.data
  const pipeline = d ? pipelines.data?.find((p) => p.id === d.pipelineId) : undefined
  const stage = pipeline?.stages.find((s) => s.id === d?.stageId)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs = validateDeal(v)
    setErrors(errs)
    if (Object.keys(errs).length) return
    const cents = parseMoneyToCents(v.value)
    save.mutate({
      title: v.title.trim(),
      // campo de valor vazio = apagar o valor que estava informado (contrato v1.2: valueCents null)
      ...(showValue ? { valueCents: cents ?? (d?.valueCents !== undefined ? null : undefined) } : {}),
      productInterest: v.productInterest.trim(),
      expectedCloseDate: v.expectedCloseDate,
      ownerId: v.ownerId,
    })
  }

  return (
    <>
      <Sheet
        open={Boolean(dealId)}
        onClose={onClose}
        title={d ? d.title : 'Negócio'}
        footer={
          d && editing ? (
            <>
              <Button onClick={() => setEditing(false)} disabled={save.isPending}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit" form="deal-edit" loading={save.isPending}>
                Salvar
              </Button>
            </>
          ) : d ? (
            <>
              {can(role, 'deal.delete') && (
                <Button variant="ghost" className="mr-auto text-danger" icon={<Trash2 className="size-4" aria-hidden />} onClick={() => setConfirmDelete(true)}>
                  Apagar
                </Button>
              )}
              <Button variant="primary" onClick={() => startEdit(d)}>
                Editar
              </Button>
            </>
          ) : undefined
        }
      >
        {deal.isPending ? (
          <div className="flex flex-col gap-3 p-5">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : deal.isError ? (
          <ErrorState error={deal.error} onRetry={() => void deal.refetch()} />
        ) : d && editing ? (
          <form id="deal-edit" onSubmit={submit} noValidate className="flex flex-col gap-4 p-5">
            <DealFields v={v} set={(k, val) => setV((p) => ({ ...p, [k]: val }))} errors={errors} showValue={showValue} />
            {save.error && <InlineError>{(save.error as Error).message}</InlineError>}
          </form>
        ) : d ? (
          <div className="flex flex-col gap-5 p-5">
            <div>
              <Link to={path(`contatos/${d.contactId}`)} className="inline-flex items-center gap-1 text-sm font-medium text-accent-text hover:underline">
                {d.contactName}
                <ChevronRight className="size-3.5" aria-hidden />
              </Link>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Badge tone={d.status === 'won' ? 'success' : d.status === 'lost' ? 'danger' : 'accent'}>{stage?.name ?? STAGE_KIND_LABELS[d.status]}</Badge>
                {d.status === 'open' && (
                  <Badge icon={<CalendarClock className="size-3" aria-hidden />}>{daysSince(d.stageEnteredAt) === 0 ? 'Entrou hoje na etapa' : `${daysSince(d.stageEnteredAt)} dias na etapa`}</Badge>
                )}
              </div>
            </div>
            {pipeline && onMove && (
              <Field label="Mover para a etapa">
                {(p) => (
                  <Select {...p} value={d.stageId} onChange={(e) => onMove(d, e.target.value)}>
                    {pipeline.stages.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} {s.kind !== 'open' ? `(${STAGE_KIND_LABELS[s.kind].toLowerCase()})` : ''}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            )}
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
              {showValue && (
                <>
                  <dt className="text-muted">Valor</dt>
                  <dd className="tabular text-fg">{d.valueCents !== undefined ? formatMoney(d.valueCents) : <span className="text-muted">Não informado</span>}</dd>
                </>
              )}
              <dt className="text-muted">Interesse</dt>
              <dd className="text-fg">{d.productInterest || <span className="text-muted">—</span>}</dd>
              <dt className="text-muted">Previsão</dt>
              <dd className="text-fg">{d.expectedCloseDate ? formatDate(d.expectedCloseDate) : <span className="text-muted">—</span>}</dd>
              <dt className="text-muted">Responsável</dt>
              <dd className="text-fg">{memberName(d.ownerId)}</dd>
              {d.status === 'lost' && (
                <>
                  <dt className="text-muted">Motivo da perda</dt>
                  <dd className="text-fg">{d.lostReason || '—'}</dd>
                </>
              )}
              <dt className="text-muted">Criado</dt>
              <dd className="text-fg">{formatDateTime(d.createdAt)}</dd>
              <dt className="text-muted">Atualizado</dt>
              <dd className="text-fg">{formatDateTime(d.updatedAt)}</dd>
            </dl>
          </div>
        ) : null}
      </Sheet>
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => remove.mutate()}
        loading={remove.isPending}
        title="Apagar negócio?"
        description={<>O negócio “{d?.title}” será apagado. O contato continua existindo. Esta ação fica registrada na auditoria e não pode ser desfeita.</>}
        confirmLabel="Apagar negócio"
      />
    </>
  )
}
