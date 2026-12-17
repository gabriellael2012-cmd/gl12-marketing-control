import type { Suggestion, SuggestionDecision, Task } from '@gl12/crm-contract'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AlarmClock, CalendarCheck, CalendarPlus, Check, CheckCircle2, ChevronRight, Lightbulb, MessageCircle, X } from 'lucide-react'
import { type FormEvent, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { keys, useCid, useInvalidateCompany, useSuggestions, useTasks } from '../api/hooks'
import { CopyButton } from '../components/CopyField'
import { Dialog } from '../components/Dialog'
import { Menu } from '../components/Menu'
import { TaskDialog } from '../components/TaskDialog'
import { useToast } from '../components/toast-context'
import { Button, Card, CardHeader, EmptyState, ErrorState, Field, PageHeader, Skeleton, Textarea } from '../components/ui'
import { cx } from '../lib/cx'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { can } from '../lib/permissions'
import { TaskRow } from './ContactDetail'
import { useNow } from '../lib/useNow'

const longDate = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', weekday: 'long', day: 'numeric', month: 'long' })

export function TodayScreen() {
  const { user } = useCrmConfig()
  const { role } = useCompany()
  const [mineOnly, setMineOnly] = useState(true)
  const [taskOpen, setTaskOpen] = useState(false)
  const canSeeTeam = can(role, 'task.assign')
  const ownerId = !canSeeTeam || mineOnly ? user.uid : undefined
  const now = useNow()
  const today = longDate.format(now)

  return (
    <div className="mx-auto w-full max-w-6xl">
      <PageHeader
        title="Hoje"
        description={today.charAt(0).toUpperCase() + today.slice(1)}
        actions={
          <>
            {canSeeTeam && (
              <div className="inline-flex rounded-lg border border-line-strong bg-surface p-0.5" role="group" aria-label="De quem são as tarefas">
                {[
                  { v: true, l: 'Minhas' },
                  { v: false, l: 'Equipe' },
                ].map((o) => (
                  <button
                    key={o.l}
                    type="button"
                    aria-pressed={mineOnly === o.v}
                    onClick={() => setMineOnly(o.v)}
                    className={cx('h-7 rounded-md px-3 text-[13px] font-medium transition-colors', mineOnly === o.v ? 'bg-sunken text-fg shadow-subtle ring-1 ring-line' : 'text-muted hover:text-fg')}
                  >
                    {o.l}
                  </button>
                ))}
              </div>
            )}
            <Button variant="primary" icon={<CalendarPlus className="size-4" aria-hidden />} onClick={() => setTaskOpen(true)}>
              Nova tarefa
            </Button>
          </>
        }
      />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <TasksPanel ownerId={ownerId} onNew={() => setTaskOpen(true)} />
        <SuggestionsPanel />
      </div>
      <TaskDialog open={taskOpen} onClose={() => setTaskOpen(false)} />
    </div>
  )
}

function TasksPanel({ ownerId, onNew }: { ownerId?: string; onNew: () => void }) {
  const { client, path } = useCrmConfig()
  const cid = useCid()
  const qc = useQueryClient()
  const toast = useToast()
  const invalidate = useInvalidateCompany()
  const overdue = useTasks('overdue', ownerId)
  const today = useTasks('today', ownerId)

  const toggle = useMutation({
    mutationFn: (t: Task) => client.tasks.update(t.id, { status: t.status === 'open' ? 'done' : 'open' }),
    onMutate: async (t) => {
      const scopes = ['overdue', 'today'] as const
      const snaps = scopes.map((s) => {
        const key = [...keys.tasks(cid, s), ownerId ?? '']
        const prev = qc.getQueryData<Task[]>(key)
        if (prev) qc.setQueryData<Task[]>(key, prev.map((x) => (x.id === t.id ? { ...x, status: x.status === 'open' ? 'done' : 'open', doneAt: new Date().toISOString() } : x)))
        return { key, prev }
      })
      return { snaps }
    },
    onError: (e, _t, ctx) => {
      ctx?.snaps.forEach((s) => s.prev && qc.setQueryData(s.key, s.prev))
      toast.error((e as Error).message)
    },
    onSuccess: (updated) => {
      if (updated.status === 'done') toast.success('Tarefa concluída.')
    },
    onSettled: () => {
      void invalidate('tasks')
      void invalidate('dashboard')
      void invalidate('suggestions')
    },
  })

  const loading = overdue.isPending || today.isPending
  const error = overdue.error ?? today.error
  const overdueOpen = overdue.data ?? []
  const todayItems = [...(today.data ?? [])].sort((a, b) => (a.status === b.status ? a.dueAt.localeCompare(b.dueAt) : a.status === 'open' ? -1 : 1))
  const total = overdueOpen.filter((t) => t.status === 'open').length + todayItems.filter((t) => t.status === 'open').length

  const contactLink = (t: Task) =>
    t.contactId ? (
      <Link to={path(`contatos/${t.contactId}`)} className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-accent-text hover:underline">
        Abrir contato <ChevronRight className="size-3" aria-hidden />
      </Link>
    ) : null

  return (
    <Card as="section">
      <CardHeader title="Tarefas" description={loading ? undefined : total ? `${total} para resolver` : undefined} />
      {loading ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={() => { void overdue.refetch(); void today.refetch() }} />
      ) : !overdueOpen.length && !todayItems.length ? (
        <EmptyState
          icon={<CalendarCheck aria-hidden />}
          title="Nada para hoje"
          description="Nenhuma tarefa atrasada ou para hoje. Crie uma tarefa para lembrar do próximo passo de um contato."
          actions={<Button onClick={onNew}>Nova tarefa</Button>}
        />
      ) : (
        <div>
          {overdueOpen.length > 0 && (
            <div>
              <h3 className="flex items-center gap-2 bg-danger-soft/50 px-4 py-2 text-[12px] font-semibold tracking-wide text-danger uppercase sm:px-5">
                Atrasadas <span className="tabular">{overdueOpen.filter((t) => t.status === 'open').length}</span>
              </h3>
              <ul className="divide-y divide-line">
                {overdueOpen.map((t) => (
                  <TaskRow key={t.id} task={t} onToggle={() => toggle.mutate(t)} pending={toggle.isPending && toggle.variables?.id === t.id} extra={contactLink(t)} />
                ))}
              </ul>
            </div>
          )}
          <div>
            <h3 className="border-y border-line bg-sunken/60 px-4 py-2 text-[12px] font-semibold tracking-wide text-muted uppercase sm:px-5">Hoje</h3>
            {todayItems.length ? (
              <ul className="divide-y divide-line">
                {todayItems.map((t) => (
                  <TaskRow key={t.id} task={t} onToggle={() => toggle.mutate(t)} pending={toggle.isPending && toggle.variables?.id === t.id} extra={contactLink(t)} />
                ))}
              </ul>
            ) : (
              <p className="px-4 py-4 text-[13px] text-muted sm:px-5">Nenhuma tarefa vence hoje.</p>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}

function addDays(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  // 9h em São Paulo
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
  return new Date(`${ymd}T09:00:00-03:00`).toISOString()
}

/** Só aceita links do WhatsApp (wa.me / api.whatsapp.com) vindos do servidor. */
function safeWhatsappUrl(url: string | undefined): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    if (u.protocol === 'https:' && (u.hostname === 'wa.me' || u.hostname === 'api.whatsapp.com')) return u.toString()
  } catch {
    /* inválido */
  }
  return null
}

function SuggestionsPanel() {
  const { client } = useCrmConfig()
  const cid = useCid()
  const qc = useQueryClient()
  const toast = useToast()
  const invalidate = useInvalidateCompany()
  const suggestions = useSuggestions()
  const [dismissing, setDismissing] = useState<Suggestion | null>(null)

  const decide = useMutation({
    mutationFn: ({ s, decision }: { s: Suggestion; decision: SuggestionDecision }) => client.suggestions.decide(s.key, decision),
    onMutate: async ({ s }) => {
      await qc.cancelQueries({ queryKey: keys.suggestions(cid) })
      const prev = qc.getQueryData<Suggestion[]>(keys.suggestions(cid))
      if (prev) qc.setQueryData<Suggestion[]>(keys.suggestions(cid), prev.filter((x) => x.key !== s.key))
      return { prev }
    },
    onError: (e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(keys.suggestions(cid), ctx.prev)
      toast.error((e as Error).message)
    },
    onSuccess: (_r, { decision }) => {
      toast.success(decision.action === 'accept' ? 'Sugestão aceita: tarefa criada.' : decision.action === 'snooze' ? 'Sugestão adiada.' : 'Sugestão dispensada.')
      if (decision.action === 'accept') void invalidate('tasks')
    },
    onSettled: () => void invalidate('suggestions'),
  })

  const items = useMemo(() => [...(suggestions.data ?? [])].sort((a, b) => a.priority - b.priority), [suggestions.data])

  return (
    <Card as="section">
      <CardHeader
        title={
          <span className="inline-flex items-center gap-2">
            <Lightbulb className="size-4 text-accent-text" aria-hidden />
            Próximas melhores ações
          </span>
        }
        description="O que vale fazer agora, cada item com o motivo. Você decide, e nada sai sem você enviar."
      />
      {suggestions.isPending ? (
        <ListSkeleton />
      ) : suggestions.isError ? (
        <ErrorState error={suggestions.error} onRetry={() => void suggestions.refetch()} />
      ) : !items.length ? (
        <EmptyState icon={<CheckCircle2 aria-hidden />} title="Nenhuma sugestão agora" description="Quando um negócio ficar parado, uma tarefa atrasar ou um contato novo ficar sem resposta, a sugestão aparece aqui." />
      ) : (
        <ul className="divide-y divide-line">
          {items.map((s) => (
            <SuggestionItem
              key={s.key}
              s={s}
              busy={decide.isPending && decide.variables?.s.key === s.key}
              onAccept={() => decide.mutate({ s, decision: { action: 'accept' } })}
              onSnooze={(days) => decide.mutate({ s, decision: { action: 'snooze', until: addDays(days) } })}
              onDismiss={() => setDismissing(s)}
            />
          ))}
        </ul>
      )}
      <DismissDialog
        suggestion={dismissing}
        onClose={() => setDismissing(null)}
        onConfirm={(reason) => {
          if (dismissing) decide.mutate({ s: dismissing, decision: { action: 'dismiss', ...(reason ? { reason } : {}) } })
          setDismissing(null)
        }}
      />
    </Card>
  )
}

const PRIORITY = { 1: { label: 'Alta', cls: 'bg-danger' }, 2: { label: 'Média', cls: 'bg-warning' }, 3: { label: 'Baixa', cls: 'bg-faint' } } as const

function SuggestionItem({ s, busy, onAccept, onSnooze, onDismiss }: { s: Suggestion; busy: boolean; onAccept: () => void; onSnooze: (days: number) => void; onDismiss: () => void }) {
  const { path } = useCrmConfig()
  const wa = safeWhatsappUrl(s.whatsappUrl)
  const p = PRIORITY[s.priority] ?? PRIORITY[3]
  return (
    <li className="px-4 py-4 sm:px-5">
      <div className="flex items-start gap-3">
        <span className={cx('mt-1.5 size-2 shrink-0 rounded-full', p.cls)} title={`Prioridade ${p.label.toLowerCase()}`} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-fg">{s.action}</p>
          <p className="mt-0.5 text-[13px] text-muted">
            <span className="sr-only">Prioridade {p.label.toLowerCase()}. Motivo: </span>
            {s.reason}
            {s.contactId && s.contactName && (
              <>
                {' · '}
                <Link to={path(`contatos/${s.contactId}`)} className="font-medium text-accent-text hover:underline">
                  {s.contactName}
                </Link>
              </>
            )}
          </p>
          {s.messageDraft && (
            <figure className="mt-3 rounded-lg border border-line bg-sunken px-3 py-2.5">
              <figcaption className="mb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">Rascunho de mensagem</figcaption>
              <blockquote className="text-[13px] leading-relaxed whitespace-pre-wrap text-fg">{s.messageDraft}</blockquote>
              <div className="mt-2 flex flex-wrap gap-2">
                <CopyButton text={s.messageDraft} label="Copiar" />
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-2.5 text-[13px] font-medium text-fg shadow-subtle hover:bg-hover">
                    <MessageCircle className="size-3.5" aria-hidden />
                    Abrir no WhatsApp
                  </a>
                )}
              </div>
            </figure>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="primary" icon={<Check className="size-3.5" aria-hidden />} onClick={onAccept} loading={busy}>
              Aceitar
            </Button>
            <Menu
              label="Adiar sugestão"
              align="start"
              items={[
                { label: 'Até amanhã', onSelect: () => onSnooze(1) },
                { label: 'Por 3 dias', onSelect: () => onSnooze(3) },
                { label: 'Por 1 semana', onSelect: () => onSnooze(7) },
              ]}
              trigger={(tp) => (
                <Button {...tp} size="sm" icon={<AlarmClock className="size-3.5" aria-hidden />} disabled={busy}>
                  Adiar
                </Button>
              )}
            />
            <Button size="sm" variant="ghost" icon={<X className="size-3.5" aria-hidden />} onClick={onDismiss} disabled={busy}>
              Dispensar
            </Button>
          </div>
        </div>
      </div>
    </li>
  )
}

function DismissDialog({ suggestion, onClose, onConfirm }: { suggestion: Suggestion | null; onClose: () => void; onConfirm: (reason: string) => void }) {
  const [reason, setReason] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    onConfirm(reason.trim())
    setReason('')
  }
  return (
    <Dialog
      open={Boolean(suggestion)}
      onClose={onClose}
      size="sm"
      title="Dispensar sugestão?"
      description="Ela não volta a aparecer para esta mesma situação."
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit" form="dismiss-form">
            Dispensar
          </Button>
        </>
      }
    >
      <form id="dismiss-form" onSubmit={submit}>
        <p className="mb-3 text-sm text-fg">{suggestion?.action}</p>
        <Field label="Motivo" optional>
          {(p) => <Textarea {...p} value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={200} data-autofocus />}
        </Field>
      </form>
    </Dialog>
  )
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-5" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="size-4 rounded-full" />
          <div className="flex-1">
            <Skeleton className="mb-2 h-4 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  )
}
