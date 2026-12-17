import { type Activity, type ActivityInput, CHANNEL_LABELS, type Contact, type ContactPatch, MANUAL_ACTIVITY_TYPES, type Task } from '@gl12/crm-contract'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRightLeft,
  Briefcase,
  CalendarPlus,
  CheckCircle2,
  Circle,
  Download,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  ShieldCheck,
  ShieldX,
  StickyNote,
  Trash2,
  Users,
  Video,
} from 'lucide-react'
import { type FormEvent, type ReactNode, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CrmApiError } from '../api/client'
import { keys, useActivities, useAllDeals, useCid, useContact, useContentSources, useInvalidateCompany, useMemberName, usePipelines, useSettings, useContactTasks } from '../api/hooks'
import { CopyButton } from '../components/CopyField'
import { DealSheet, NewDealDialog } from '../components/DealDialogs'
import { ConfirmDialog, Dialog } from '../components/Dialog'
import { ContactForm } from '../components/ContactForm'
import { Menu, type MenuItem } from '../components/Menu'
import { TaskDialog } from '../components/TaskDialog'
import { useToast } from '../components/toast-context'
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, ErrorState, IconButton, Skeleton, Textarea } from '../components/ui'
import { cx } from '../lib/cx'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { firstName, formatDateTime, formatDue, formatMoney, formatPhone, formatRelative, whatsappLink } from '../lib/format'
import { can, canSeeValues } from '../lib/permissions'
import { STAGE_KIND_LABELS } from '../lib/pipeline'
import { type ContactFormValues } from '../lib/validation'

const ACTIVITY_META: Record<Activity['type'], { label: string; icon: typeof StickyNote }> = {
  nota: { label: 'Nota', icon: StickyNote },
  ligacao: { label: 'Ligação', icon: Phone },
  mensagem: { label: 'Mensagem', icon: MessageSquare },
  reuniao: { label: 'Reunião', icon: Users },
  etapa: { label: 'Mudança de etapa', icon: ArrowRightLeft },
  tarefa: { label: 'Tarefa', icon: CheckCircle2 },
}

const toFormValues = (c: Contact): ContactFormValues => ({
  name: c.name,
  phone: c.phone,
  email: c.email,
  instagram: c.instagram,
  companyName: c.companyName ?? '',
  jobTitle: c.jobTitle ?? '',
  city: c.city ?? '',
  channel: c.channel,
  contentSourceId: c.contentSourceId,
  tags: c.tags,
  ownerId: c.ownerId,
  consentGiven: c.consent.given,
  consentText: c.consent.text,
})

export function ContactDetailScreen() {
  const { id = '' } = useParams()
  const { path } = useCrmConfig()
  const contact = useContact(id)

  if (contact.isPending) return <DetailSkeleton />
  if (contact.isError) {
    const notFound = contact.error instanceof CrmApiError && contact.error.status === 404
    return (
      <div className="mx-auto max-w-6xl">
        <BackLink to={path('contatos')} />
        <Card>
          {notFound ? (
            <EmptyState icon={<Users aria-hidden />} title="Contato não encontrado" description="Ele pode ter sido apagado ou você não tem acesso a ele." />
          ) : (
            <ErrorState error={contact.error} onRetry={() => void contact.refetch()} />
          )}
        </Card>
      </div>
    )
  }
  return <ContactView contact={contact.data} />
}

function BackLink({ to }: { to: string }) {
  return (
    <Link to={to} className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-fg">
      <ArrowLeft className="size-3.5" aria-hidden />
      Contatos
    </Link>
  )
}

function ContactView({ contact: c }: { contact: Contact }) {
  const { client, path } = useCrmConfig()
  const { role } = useCompany()
  const cid = useCid()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const toast = useToast()
  const invalidate = useInvalidateCompany()
  const sources = useContentSources()
  const memberName = useMemberName()
  const [editing, setEditing] = useState(false)
  const [waOpen, setWaOpen] = useState(false)
  const [dealOpen, setDealOpen] = useState(false)
  const [taskOpen, setTaskOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [openDeal, setOpenDeal] = useState<string | null>(null)

  const update = useMutation({
    mutationFn: (patch: ContactPatch) => client.contacts.update(c.id, patch),
    onSuccess: (updated) => {
      qc.setQueryData(keys.contact(cid, c.id), updated)
      void invalidate('contacts')
      void invalidate('activities', c.id)
      toast.success('Contato atualizado.')
      setEditing(false)
    },
  })
  const remove = useMutation({
    mutationFn: () => client.contacts.remove(c.id),
    onSuccess: () => {
      qc.removeQueries({ queryKey: keys.contact(cid, c.id) })
      void invalidate('contacts')
      void invalidate('deals')
      void invalidate('tasks')
      void invalidate('dashboard')
      toast.success('Contato e todo o histórico dele foram apagados.')
      navigate(path('contatos'), { replace: true })
    },
  })
  const exportData = useMutation({
    mutationFn: () => client.contacts.export(c.id),
    onSuccess: (data) => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `contato-${c.id}.json`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      toast.success('Arquivo de exportação baixado.')
    },
    onError: (e) => toast.error((e as Error).message),
  })

  const source = c.contentSourceId ? sources.data?.find((s) => s.id === c.contentSourceId) : undefined
  const subtitle = [c.jobTitle, c.companyName].filter(Boolean).join(' · ')

  const canExport = can(role, 'contact.export')
  const canDelete = can(role, 'contact.delete')
  const menuItems: MenuItem[] = [
    ...(canExport ? [{ label: 'Exportar dados (LGPD)', icon: <Download aria-hidden />, onSelect: () => exportData.mutate() }] : []),
    ...(canExport && canDelete ? [{ type: 'separator' as const }] : []),
    ...(canDelete ? [{ label: 'Apagar contato', icon: <Trash2 aria-hidden />, danger: true, onSelect: () => setConfirmDelete(true) }] : []),
  ]

  return (
    <div className="mx-auto w-full max-w-6xl">
      <BackLink to={path('contatos')} />
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <Avatar name={c.name} size="lg" />
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight text-fg sm:text-[22px]">{c.name}</h1>
            {subtitle && <p className="mt-0.5 truncate text-sm text-muted">{subtitle}</p>}
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Badge>{CHANNEL_LABELS[c.channel] ?? c.channel}</Badge>
              {source && <Badge tone="info" icon={<Video className="size-3" aria-hidden />}>{source.name}</Badge>}
              {c.tags.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:flex-wrap [&>button]:min-w-0 [&>button]:flex-1 [&>button]:gap-1.5 [&>button]:px-2 sm:[&>button]:flex-none sm:[&>button]:gap-2 sm:[&>button]:px-3.5">
          {c.phone && (
            <Button icon={<MessageCircle className="size-4" aria-hidden />} onClick={() => setWaOpen(true)}>
              WhatsApp
            </Button>
          )}
          <Button icon={<Pencil className="size-4" aria-hidden />} onClick={() => setEditing(true)}>
            Editar
          </Button>
          <Button variant="primary" icon={<Plus className="size-4" aria-hidden />} onClick={() => setDealOpen(true)}>
            Negócio
          </Button>
          {menuItems.length > 0 && (
            <Menu
              label="Mais ações"
              items={menuItems}
              trigger={(p) => (
                <IconButton {...p} label="Mais ações" className="border border-line-strong bg-surface">
                  <MoreHorizontal className="size-4" aria-hidden />
                </IconButton>
              )}
            />
          )}
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="order-2 flex min-w-0 flex-col gap-5 lg:order-1">
          <Timeline contact={c} />
        </div>
        <aside className="order-1 flex flex-col gap-5 lg:order-2">
          <Card>
            <CardHeader title="Dados" />
            <dl className="flex flex-col gap-3 px-4 py-4 text-sm sm:px-5">
              <InfoRow icon={<Phone aria-hidden />} label="Telefone">
                {c.phone ? (
                  <span className="flex items-center gap-2">
                    <a href={`tel:+${c.phone}`} className="tabular text-fg hover:underline">{formatPhone(c.phone)}</a>
                  </span>
                ) : null}
              </InfoRow>
              <InfoRow icon={<Mail aria-hidden />} label="E-mail">
                {c.email ? <a href={`mailto:${c.email}`} className="break-all text-fg hover:underline">{c.email}</a> : null}
              </InfoRow>
              <InfoRow icon={<span className="text-[13px] font-semibold">@</span>} label="Instagram">
                {c.instagram ? <span className="text-fg">@{c.instagram}</span> : null}
              </InfoRow>
              <InfoRow icon={<MapPin aria-hidden />} label="Cidade">
                {c.city || null}
              </InfoRow>
              <InfoRow icon={<Users aria-hidden />} label="Responsável">
                {memberName(c.ownerId)}
              </InfoRow>
              <InfoRow icon={<Video aria-hidden />} label="Origem de conteúdo">
                {c.contentSourceId ? (source?.name ?? 'Origem removida') : 'Não sei'}
              </InfoRow>
            </dl>
            <div className="border-t border-line px-4 py-3 text-[12px] text-muted sm:px-5">Criado {formatRelative(c.createdAt)} · atualizado {formatRelative(c.updatedAt)}</div>
          </Card>
          <ConsentCard contact={c} />
          <DealsCard contact={c} onOpen={setOpenDeal} onNew={() => setDealOpen(true)} />
          <TasksCard contact={c} onNew={() => setTaskOpen(true)} />
        </aside>
      </div>

      <Dialog open={editing} onClose={() => setEditing(false)} title="Editar contato" size="lg">
        <ContactForm mode="edit" initial={toFormValues(c)} onSubmit={(input) => update.mutate(input)} onCancel={() => setEditing(false)} submitting={update.isPending} serverError={update.error ?? undefined} />
      </Dialog>
      <WhatsAppDialog open={waOpen} onClose={() => setWaOpen(false)} contact={c} />
      <NewDealDialog open={dealOpen} onClose={() => setDealOpen(false)} contact={{ id: c.id, name: c.name }} />
      <TaskDialog open={taskOpen} onClose={() => setTaskOpen(false)} contact={{ id: c.id, name: c.name }} />
      <DealSheet dealId={openDeal} onClose={() => setOpenDeal(null)} />
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => remove.mutate()}
        loading={remove.isPending}
        title="Apagar contato definitivamente?"
        description={
          <>
            Isso apaga <strong className="text-fg">{c.name}</strong> e todo o histórico dele: atividades, negócios e tarefas. Use quando a pessoa pedir a exclusão dos dados
            (LGPD). A auditoria registra quem apagou e quando, sem guardar dados pessoais. <strong className="text-fg">Não pode ser desfeito.</strong>
            {remove.error && <span className="mt-2 block text-danger">{(remove.error as Error).message}</span>}
          </>
        }
        confirmText={c.name}
        confirmLabel="Apagar para sempre"
      />
    </div>
  )
}

function InfoRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center text-muted [&>svg]:size-4" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <dt className="text-[12px] text-muted">{label}</dt>
        <dd className="text-sm text-fg">{children ?? <span className="text-faint">—</span>}</dd>
      </div>
    </div>
  )
}

function ConsentCard({ contact: c }: { contact: Contact }) {
  const memberName = useMemberName()
  const given = c.consent.given
  return (
    <Card>
      <CardHeader title="Consentimento" />
      <div className="flex flex-col gap-2 px-4 py-4 sm:px-5">
        <div className={cx('flex items-center gap-2 text-sm font-medium', given ? 'text-success' : 'text-warning')}>
          {given ? <ShieldCheck className="size-4" aria-hidden /> : <ShieldX className="size-4" aria-hidden />}
          {given ? 'Autorizou contato comercial' : 'Não autorizou contato comercial'}
        </div>
        {c.consent.text && <p className="text-[13px] leading-relaxed text-fg">{c.consent.text}</p>}
        <p className="text-[12px] text-muted">
          Registrado {c.consent.at ? formatDateTime(c.consent.at) : '—'}
          {c.consent.recordedBy ? ` por ${memberName(c.consent.recordedBy, { you: true })}` : ''}
        </p>
      </div>
    </Card>
  )
}

function DealsCard({ contact: c, onOpen, onNew }: { contact: Contact; onOpen: (id: string) => void; onNew: () => void }) {
  const { role } = useCompany()
  const deals = useAllDeals({ contactId: c.id })
  const pipelines = usePipelines()
  const settings = useSettings()
  const showValue = canSeeValues(role, settings.data)
  const items = deals.data?.items ?? []
  return (
    <Card>
      <CardHeader
        title={`Negócios${items.length ? ` (${items.length})` : ''}`}
        actions={
          <IconButton label="Novo negócio" size="sm" onClick={onNew}>
            <Plus className="size-4" aria-hidden />
          </IconButton>
        }
      />
      {deals.isPending ? (
        <div className="flex flex-col gap-2 p-4">
          <Skeleton className="h-10 w-full" />
        </div>
      ) : deals.isError ? (
        <ErrorState error={deals.error} onRetry={() => void deals.refetch()} />
      ) : !items.length ? (
        <p className="px-4 py-4 text-[13px] text-muted sm:px-5">Nenhum negócio com este contato.</p>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((d) => {
            const stage = pipelines.data?.find((p) => p.id === d.pipelineId)?.stages.find((s) => s.id === d.stageId)
            return (
              <li key={d.id}>
                <button type="button" onClick={() => onOpen(d.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-hover sm:px-5">
                  <Briefcase className="size-4 shrink-0 text-muted" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-fg">{d.title}</span>
                    <span className="block truncate text-[12px] text-muted">{stage?.name ?? STAGE_KIND_LABELS[d.status]}</span>
                  </span>
                  {showValue && d.valueCents !== undefined && <span className="tabular text-[13px] text-fg">{formatMoney(d.valueCents)}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

function TasksCard({ contact: c, onNew }: { contact: Contact; onNew: () => void }) {
  const { client } = useCrmConfig()
  const tasks = useContactTasks(c.id)
  const toast = useToast()
  const invalidate = useInvalidateCompany()
  const items = useMemo(
    () =>
      [...(tasks.data ?? [])].sort((a, b) => (a.status === b.status ? a.dueAt.localeCompare(b.dueAt) : a.status === 'open' ? -1 : 1)),
    [tasks.data],
  )
  const toggle = useMutation({
    mutationFn: (t: Task) => client.tasks.update(t.id, { status: t.status === 'open' ? 'done' : 'open' }),
    onSuccess: () => {
      void invalidate('tasks')
      void invalidate('dashboard')
      void invalidate('suggestions')
    },
    onError: (e) => toast.error((e as Error).message),
  })
  return (
    <Card>
      <CardHeader
        title="Tarefas"
        actions={
          <IconButton label="Nova tarefa" size="sm" onClick={onNew}>
            <CalendarPlus className="size-4" aria-hidden />
          </IconButton>
        }
      />
      {tasks.isPending ? (
        <div className="p-4">
          <Skeleton className="h-10 w-full" />
        </div>
      ) : tasks.isError ? (
        <ErrorState error={tasks.error} onRetry={() => void tasks.refetch()} />
      ) : !items.length ? (
        <p className="px-4 py-4 text-[13px] text-muted sm:px-5">Nenhuma tarefa para este contato.</p>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((t) => (
            <TaskRow key={t.id} task={t} onToggle={() => toggle.mutate(t)} pending={toggle.isPending && toggle.variables?.id === t.id} />
          ))}
        </ul>
      )}
    </Card>
  )
}

export function TaskRow({ task: t, onToggle, pending, extra }: { task: Task; onToggle: () => void; pending?: boolean; extra?: ReactNode }) {
  const done = t.status === 'done'
  const due = formatDue(t.dueAt)
  return (
    <li className="flex items-start gap-3 px-4 py-3 sm:px-5">
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={done ? `Reabrir: ${t.title}` : `Concluir: ${t.title}`}
        onClick={onToggle}
        disabled={pending}
        className={cx('mt-0.5 shrink-0 rounded-full transition-colors disabled:opacity-50', done ? 'text-success' : 'text-faint hover:text-accent-text')}
      >
        {done ? <CheckCircle2 className="size-[18px]" aria-hidden /> : <Circle className="size-[18px]" aria-hidden />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cx('text-sm', done ? 'text-muted line-through' : 'text-fg')}>{t.title}</p>
        <p className={cx('mt-0.5 text-[12px]', done ? 'text-muted' : due.tone === 'danger' ? 'text-danger' : due.tone === 'warning' ? 'text-warning' : 'text-muted')}>
          {done ? `Concluída ${formatRelative(t.doneAt ?? t.updatedAt)}` : due.label}
        </p>
        {extra}
      </div>
    </li>
  )
}

function Timeline({ contact: c }: { contact: Contact }) {
  const { client } = useCrmConfig()
  const activities = useActivities(c.id)
  const memberName = useMemberName()
  const toast = useToast()
  const invalidate = useInvalidateCompany()
  const [type, setType] = useState<ActivityInput['type']>('nota')
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const add = useMutation({
    mutationFn: (input: ActivityInput) => client.contacts.addActivity(c.id, input),
    onSuccess: () => {
      setText('')
      void invalidate('activities', c.id)
      toast.success('Registrado na linha do tempo.')
    },
  })
  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    if (!text.trim()) {
      setError('Escreva o que aconteceu.')
      return
    }
    if (text.trim().length > 2000) {
      setError('Use até 2000 caracteres.')
      return
    }
    setError(null)
    add.mutate({ type, text: text.trim() })
  }
  const items = useMemo(() => [...(activities.data ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [activities.data])

  return (
    <Card as="section">
      <CardHeader title="Linha do tempo" description="Notas, ligações, mensagens e reuniões. Mudanças de etapa entram sozinhas." />
      <form onSubmit={submit} className="border-b border-line px-4 py-4 sm:px-5" aria-label="Registrar atividade">
        <div className="mb-2 flex flex-wrap gap-1" role="radiogroup" aria-label="Tipo de atividade">
          {MANUAL_ACTIVITY_TYPES.map((t) => {
            const M = ACTIVITY_META[t]
            return (
              <label
                key={t}
                className={cx(
                  'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--crm-ring)]',
                  type === t ? 'bg-accent-soft text-accent-text' : 'text-muted hover:bg-hover hover:text-fg',
                )}
              >
                <input type="radio" name="activity-type" className="sr-only" checked={type === t} onChange={() => setType(t)} />
                <M.icon className="size-3.5" aria-hidden />
                {M.label}
              </label>
            )
          })}
        </div>
        <Textarea
          aria-label="Descrição da atividade"
          value={text}
          invalid={Boolean(error)}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit()
          }}
          placeholder={type === 'ligacao' ? 'Como foi a ligação?' : type === 'reuniao' ? 'O que foi combinado na reunião?' : type === 'mensagem' ? 'Resumo da mensagem trocada' : 'Escreva uma nota…'}
          rows={2}
          maxLength={2000}
        />
        {(error || add.error) && (
          <p role="alert" className="mt-1.5 text-[13px] text-danger">
            {error ?? (add.error as Error).message}
          </p>
        )}
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="hidden text-[12px] text-muted sm:inline">Ctrl+Enter para registrar</span>
          <Button type="submit" size="sm" variant="primary" loading={add.isPending} className="ml-auto">
            Registrar
          </Button>
        </div>
      </form>
      {activities.isPending ? (
        <div className="flex flex-col gap-4 p-5">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="size-7 rounded-full" />
              <div className="flex-1">
                <Skeleton className="mb-2 h-3 w-32" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : activities.isError ? (
        <ErrorState error={activities.error} onRetry={() => void activities.refetch()} />
      ) : !items.length ? (
        <EmptyState icon={<StickyNote aria-hidden />} title="Nada registrado ainda" description="Registre a primeira conversa, ligação ou nota sobre este contato." />
      ) : (
        <ol className="relative px-4 py-4 sm:px-5" aria-label="Atividades">
          {items.map((a, i) => {
            const M = ACTIVITY_META[a.type] ?? ACTIVITY_META.nota
            const system = a.type === 'etapa' || a.type === 'tarefa'
            return (
              <li key={a.id} className="relative flex gap-3 pb-5 last:pb-0">
                {i < items.length - 1 && <span className="absolute top-8 bottom-0 left-[13px] w-px bg-line" aria-hidden />}
                <span className={cx('relative flex size-7 shrink-0 items-center justify-center rounded-full ring-1', system ? 'bg-sunken text-muted ring-line' : 'bg-accent-soft text-accent-text ring-transparent')}>
                  <M.icon className="size-3.5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-[12px] text-muted">
                    <span className="font-medium text-fg">{M.label}</span> · {memberName(a.createdBy)} · <time dateTime={a.createdAt} title={formatDateTime(a.createdAt)}>{formatRelative(a.createdAt)}</time>
                  </p>
                  <p className={cx('mt-1 text-sm leading-relaxed whitespace-pre-wrap break-words', system ? 'text-muted' : 'text-fg')}>{a.text}</p>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </Card>
  )
}

/** Abre o WhatsApp com o texto pronto. O CRM não envia nada: quem envia é a pessoa, no app. */
function WhatsAppDialog({ open, onClose, contact: c }: { open: boolean; onClose: () => void; contact: Contact }) {
  const [text, setText] = useState(() => `Olá, ${firstName(c.name)}!`)
  const link = whatsappLink(c.phone, text)
  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="sm"
      title="Abrir no WhatsApp"
      description="O WhatsApp abre com a mensagem pronta para você revisar e enviar. O CRM não envia nada sozinho."
      footer={
        <>
          <CopyButton text={text} label="Copiar texto" size="md" />
          {link ? (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-accent px-3.5 text-sm font-medium text-accent-fg shadow-subtle hover:bg-accent-hover"
            >
              <MessageCircle className="size-4" aria-hidden />
              Abrir no WhatsApp
            </a>
          ) : (
            <span className="text-[13px] text-danger">Telefone inválido para WhatsApp.</span>
          )}
        </>
      }
    >
      <p className="mb-2 text-[13px] text-muted">Para {formatPhone(c.phone)}</p>
      <Textarea aria-label="Mensagem" value={text} onChange={(e) => setText(e.target.value)} rows={4} data-autofocus />
    </Dialog>
  )
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl" aria-busy="true" aria-label="Carregando contato">
      <Skeleton className="mb-4 h-4 w-20" />
      <div className="mb-6 flex items-center gap-3.5">
        <Skeleton className="size-12 rounded-full" />
        <div className="flex-1">
          <Skeleton className="mb-2 h-6 w-56" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    </div>
  )
}
