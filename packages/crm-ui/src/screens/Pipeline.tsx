import type { Deal, Pipeline, Stage } from '@gl12/crm-contract'
import {
  type Announcements,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowRightLeft, Clock, GripVertical, KanbanSquare, MoreHorizontal, Plus, Settings2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { keys, useAllDeals, useCid, useMemberName, useMembers, usePipelines, useSettings } from '../api/hooks'
import { DealSheet, NewDealDialog } from '../components/DealDialogs'
import { LostReasonDialog } from '../components/LostReasonDialog'
import { Menu } from '../components/Menu'
import { useToast } from '../components/toast-context'
import { Avatar, Badge, Button, Card, EmptyState, ErrorState, IconButton, PageHeader, Select, Skeleton } from '../components/ui'
import { cx } from '../lib/cx'
import { SuggestedPipelineBadge } from '../components/SuggestedPipelineBadge'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { daysSince, formatMoney } from '../lib/format'
import { can, canSeeValues } from '../lib/permissions'
import { applyStageChange, defaultPipeline, isStale, STAGE_KIND_LABELS, staleLimit } from '../lib/pipeline'
import { memberLabel } from '../lib/member'

type DealsData = { items: Deal[]; truncated: boolean }
type MoveVars = { deal: Deal; stage: Stage; lostReason?: string }

/** Mudança de etapa com atualização otimista e volta ao estado anterior se o servidor recusar. */
const moveDealKey = (cid: string) => ['moveDeal', cid]

/** Mudança de etapa ainda sendo gravada: mostra "Salvando…" e avisa antes de fechar/recarregar a página. */
function useSavingMoves() {
  const saving = useIsMutating({ mutationKey: moveDealKey(useCid()) }) > 0
  useEffect(() => {
    if (!saving) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [saving])
  return saving
}

function useMoveDeal(pipelineId: string | undefined) {
  const { client } = useCrmConfig()
  const cid = useCid()
  const qc = useQueryClient()
  const toast = useToast()
  const key = keys.deals(cid, { pipelineId })
  const mutationKey = moveDealKey(cid)
  // Outra mudança de etapa ainda em andamento (a que está terminando também conta)? Então a resposta desta é
  // velha: não sobrescreve a tela nem recarrega a lista, senão o cartão "volta" por um instante. A última recarrega.
  const othersPending = () => qc.isMutating({ mutationKey }) > 1
  return useMutation({
    mutationKey,
    mutationFn: ({ deal, stage, lostReason }: MoveVars) => client.deals.moveStage(deal.id, { stageId: stage.id, ...(lostReason ? { lostReason } : {}) }),
    onMutate: async ({ deal, stage, lostReason }) => {
      await qc.cancelQueries({ queryKey: key })
      const previous = qc.getQueryData<DealsData>(key)
      if (previous) {
        qc.setQueryData<DealsData>(key, { ...previous, items: previous.items.map((d) => (d.id === deal.id ? applyStageChange(d, stage, lostReason) : d)) })
      }
      return { previous }
    },
    onError: (err, { deal }, ctx) => {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous)
      toast.error(`Não foi possível mover “${deal.title}”. ${(err as Error).message}`)
    },
    onSuccess: (updated, { stage }) => {
      if (!othersPending()) qc.setQueryData<DealsData>(key, (cur) => (cur ? { ...cur, items: cur.items.map((d) => (d.id === updated.id ? updated : d)) } : cur))
      qc.setQueryData(keys.deal(cid, updated.id), updated)
      toast.success(`“${updated.title}” movido para ${stage.name}.`)
    },
    onSettled: (_d, _e, { deal }) => {
      if (!othersPending()) void qc.invalidateQueries({ queryKey: keys.deals(cid) })
      void qc.invalidateQueries({ queryKey: keys.dashboard(cid) })
      void qc.invalidateQueries({ queryKey: keys.suggestions(cid) })
      void qc.invalidateQueries({ queryKey: keys.activities(cid, deal.contactId) })
    },
  })
}

export function PipelineScreen() {
  const pipelines = usePipelines()
  const { role } = useCompany()
  const { path } = useCrmConfig()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()

  if (pipelines.isPending) return <BoardSkeleton />
  if (pipelines.isError) return <ErrorState error={pipelines.error} onRetry={() => void pipelines.refetch()} />
  if (!pipelines.data.length) {
    return (
      <div className="mx-auto max-w-7xl">
        <PageHeader title="Funil" />
        <Card>
          <EmptyState
            icon={<KanbanSquare aria-hidden />}
            title="Nenhum funil configurado"
            description={can(role, 'pipeline.manage') ? 'Crie o funil da empresa com as etapas do seu processo de venda.' : 'Peça a um administrador para criar o funil da empresa.'}
            actions={can(role, 'pipeline.manage') ? <Button variant="primary" onClick={() => navigate(path('configuracoes/funil'))}>Configurar funil</Button> : undefined}
          />
        </Card>
      </div>
    )
  }
  const selected = pipelines.data.find((p) => p.id === params.get('funil')) ?? defaultPipeline(pipelines.data)!
  return (
    <Board
      key={selected.id}
      pipeline={selected}
      pipelines={pipelines.data}
      onPipeline={(id) => {
        const next = new URLSearchParams(params)
        next.set('funil', id)
        setParams(next, { replace: true })
      }}
    />
  )
}

function Board({ pipeline, pipelines, onPipeline }: { pipeline: Pipeline; pipelines: Pipeline[]; onPipeline: (id: string) => void }) {
  const { user, path } = useCrmConfig()
  const { role } = useCompany()
  const navigate = useNavigate()
  const deals = useAllDeals({ pipelineId: pipeline.id })
  const settings = useSettings()
  const members = useMembers()
  const move = useMoveDeal(pipeline.id)
  const saving = useSavingMoves()
  const [owner, setOwner] = useState<string>('*')
  const [openDeal, setOpenDeal] = useState<string | null>(null)
  const [newDealStage, setNewDealStage] = useState<string | null>(null)
  const [pendingLost, setPendingLost] = useState<{ deal: Deal; stage: Stage } | null>(null)
  const [dragging, setDragging] = useState<Deal | null>(null)
  const showValue = canSeeValues(role, settings.data)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 6 } }),
    useSensor(KeyboardSensor),
  )

  const visible = useMemo(() => (deals.data?.items ?? []).filter((d) => owner === '*' || d.ownerId === owner), [deals.data, owner])
  const byStage = useMemo(() => {
    const m = new Map<string, Deal[]>()
    for (const s of pipeline.stages) m.set(s.id, [])
    for (const d of visible) m.get(d.stageId)?.push(d)
    for (const list of m.values()) list.sort((a, b) => b.stageEnteredAt.localeCompare(a.stageEnteredAt))
    return m
  }, [visible, pipeline.stages])

  const requestMove = (deal: Deal, stageId: string) => {
    if (deal.stageId === stageId) return
    const stage = pipeline.stages.find((s) => s.id === stageId)
    if (!stage) return
    if (stage.kind === 'lost') setPendingLost({ deal, stage })
    else move.mutate({ deal, stage })
  }

  const stageName = (id: string | number | undefined) => pipeline.stages.find((s) => s.id === id)?.name ?? 'fora de uma etapa'
  const dealTitle = (id: string | number) => (deals.data?.items ?? []).find((d) => d.id === id)?.title ?? 'negócio'
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Pegou “${dealTitle(active.id)}”. Use as setas para escolher a etapa e Espaço para soltar; Esc cancela.`,
    onDragOver: ({ active, over }) => (over ? `“${dealTitle(active.id)}” sobre a etapa ${stageName(over.id)}.` : `“${dealTitle(active.id)}” fora de uma etapa.`),
    onDragEnd: ({ active, over }) => (over ? `“${dealTitle(active.id)}” solto na etapa ${stageName(over.id)}.` : `“${dealTitle(active.id)}” não foi movido.`),
    onDragCancel: ({ active }) => `Movimento de “${dealTitle(active.id)}” cancelado.`,
  }

  const onDragStart = (e: DragStartEvent) => setDragging((deals.data?.items ?? []).find((d) => d.id === e.active.id) ?? null)
  const onDragEnd = (e: DragEndEvent) => {
    setDragging(null)
    const deal = (deals.data?.items ?? []).find((d) => d.id === e.active.id)
    if (deal && e.over) requestMove(deal, String(e.over.id))
  }

  const openStages = pipeline.stages.filter((s) => s.kind === 'open')
  const openTotal = visible.filter((d) => d.status === 'open').reduce((sum, d) => sum + (d.valueCents ?? 0), 0)

  return (
    <div className="flex min-h-0 flex-col">
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            Funil
            {pipeline.suggested && <SuggestedPipelineBadge editTo={can(role, 'pipeline.manage') ? path('configuracoes/funil') : undefined} />}
          </span>
        }
        description={
          deals.data
            ? `${visible.filter((d) => d.status === 'open').length} negócios em andamento${showValue && openTotal ? ` · ${formatMoney(openTotal)} em aberto (só valores informados)` : ''}`
            : undefined
        }
        actions={
          <>
            {pipelines.length > 1 && (
              <Select aria-label="Funil" value={pipeline.id} onChange={(e) => onPipeline(e.target.value)} className="w-auto min-w-40">
                {pipelines.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            )}
            <Select aria-label="Filtrar por responsável" value={owner} onChange={(e) => setOwner(e.target.value)} className="w-auto min-w-40">
              <option value="*">Todos os responsáveis</option>
              <option value={user.uid}>Meus negócios</option>
              <option value="">Sem responsável</option>
              {(members.data ?? [])
                .filter((m) => m.uid !== user.uid)
                .map((m) => (
                  <option key={m.uid} value={m.uid}>
                    {memberLabel(m, 'Membro')}
                  </option>
                ))}
            </Select>
            {can(role, 'pipeline.manage') && (
              <IconButton label="Configurar etapas do funil" className="border border-line-strong bg-surface" onClick={() => navigate(path('configuracoes/funil'))}>
                <Settings2 className="size-4" aria-hidden />
              </IconButton>
            )}
            <Button variant="primary" icon={<Plus className="size-4" aria-hidden />} onClick={() => setNewDealStage(openStages[0]?.id ?? '')}>
              Novo negócio
            </Button>
          </>
        }
      />

      {deals.isError ? (
        <Card>
          <ErrorState error={deals.error} onRetry={() => void deals.refetch()} />
        </Card>
      ) : (
        <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setDragging(null)} accessibility={{ announcements, screenReaderInstructions: { draggable: 'Para mover um negócio com o teclado: Espaço para pegar, setas para escolher a etapa, Espaço para soltar, Esc para cancelar. Ou use o botão “Mover para…”.' } }}>
          <div className="scrollbar-thin -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:snap-none lg:px-8" role="list" aria-label={`Etapas do funil ${pipeline.name}`}>
            {pipeline.stages.map((stage) => (
              <Column
                key={stage.id}
                stage={stage}
                deals={byStage.get(stage.id) ?? []}
                loading={deals.isPending}
                showValue={showValue}
                staleDefault={settings.data?.defaultStaleDays}
                stages={pipeline.stages}
                onOpen={setOpenDeal}
                onMove={requestMove}
                onAdd={stage.kind === 'open' ? () => setNewDealStage(stage.id) : undefined}
              />
            ))}
          </div>
          <DragOverlay dropAnimation={null}>{dragging ? <DealCard deal={dragging} stage={pipeline.stages.find((s) => s.id === dragging.stageId)} showValue={showValue} staleDefault={settings.data?.defaultStaleDays} overlay /> : null}</DragOverlay>
        </DndContext>
      )}
      <p role="status" className="mt-2 min-h-[18px] text-[12px] text-muted">{saving ? 'Salvando…' : ''}</p>
      {deals.data?.truncated && <p className="mt-2 text-[12px] text-warning">Mostrando os primeiros 4.000 negócios deste funil.</p>}
      {!deals.isPending && deals.data && !deals.data.items.length && (
        <p className="mt-2 text-center text-[13px] text-muted">Nenhum negócio neste funil ainda. Crie um pelo botão “Novo negócio” ou a partir de um contato.</p>
      )}

      <DealSheet dealId={openDeal} onClose={() => setOpenDeal(null)} onMove={(d, sid) => requestMove(d, sid)} />
      <NewDealDialog open={newDealStage !== null} onClose={() => setNewDealStage(null)} pipelineId={pipeline.id} stageId={newDealStage ?? undefined} />
      <LostReasonDialog
        open={Boolean(pendingLost)}
        onClose={() => setPendingLost(null)}
        dealTitle={pendingLost?.deal.title ?? ''}
        stageName={pendingLost?.stage.name ?? ''}
        onConfirm={(reason) => {
          if (pendingLost) move.mutate({ ...pendingLost, lostReason: reason })
          setPendingLost(null)
        }}
      />
    </div>
  )
}

function Column({
  stage,
  deals,
  loading,
  showValue,
  staleDefault,
  stages,
  onOpen,
  onMove,
  onAdd,
}: {
  stage: Stage
  deals: Deal[]
  loading: boolean
  showValue: boolean
  staleDefault?: number
  stages: Stage[]
  onOpen: (id: string) => void
  onMove: (deal: Deal, stageId: string) => void
  onAdd?: () => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id })
  const total = deals.reduce((s, d) => s + (d.valueCents ?? 0), 0)
  const dot = stage.kind === 'won' ? 'bg-success' : stage.kind === 'lost' ? 'bg-danger' : 'bg-accent'
  return (
    <section
      role="listitem"
      aria-label={`${stage.name}: ${deals.length} negócios`}
      className={cx('flex w-[82vw] max-w-[300px] shrink-0 snap-start flex-col rounded-xl border bg-sunken/70 sm:w-[272px] xl:w-auto xl:max-w-[340px] xl:min-w-[212px] xl:flex-1 xl:basis-0', isOver ? 'border-accent ring-2 ring-accent-soft' : 'border-line')}
    >
      <header className="flex items-center gap-2 px-3 pt-3 pb-2">
        <span className={cx('size-2 shrink-0 rounded-full', dot)} aria-hidden />
        <h2 className="min-w-0 flex-1 truncate text-[13px] font-semibold text-fg" title={stage.name}>
          {stage.name}
        </h2>
        <span className="tabular text-[12px] text-muted">{deals.length}</span>
        {onAdd && (
          <IconButton label={`Novo negócio em ${stage.name}`} size="sm" onClick={onAdd} className="-mr-1">
            <Plus className="size-3.5" aria-hidden />
          </IconButton>
        )}
      </header>
      {showValue && total > 0 && <p className="tabular -mt-1 px-3 pb-2 text-[12px] text-muted">{formatMoney(total)}</p>}
      <div ref={setNodeRef} className="flex min-h-24 flex-1 flex-col gap-2 px-2 pb-2">
        {loading ? (
          <>
            <Skeleton className="h-[84px] w-full rounded-lg" />
            <Skeleton className="h-[84px] w-full rounded-lg" />
          </>
        ) : deals.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-line-strong px-3 py-6 text-center text-[12px] text-muted">
            {stage.kind === 'open' ? 'Arraste um negócio para cá' : stage.kind === 'won' ? 'Negócios ganhos aparecem aqui' : 'Negócios perdidos aparecem aqui'}
          </div>
        ) : (
          deals.map((d) => <DraggableDeal key={d.id} deal={d} stage={stage} stages={stages} showValue={showValue} staleDefault={staleDefault} onOpen={onOpen} onMove={onMove} />)
        )}
      </div>
    </section>
  )
}

function DraggableDeal(props: { deal: Deal; stage: Stage; stages: Stage[]; showValue: boolean; staleDefault?: number; onOpen: (id: string) => void; onMove: (deal: Deal, stageId: string) => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: props.deal.id })
  // mouse/toque: o cartão inteiro arrasta; teclado: só pela alça (Espaço), para não roubar o Enter dos botões
  const { onKeyDown, ...pointer } = (listeners ?? {}) as Record<string, (e: unknown) => void>
  return (
    <div ref={setNodeRef} {...pointer} className={cx(isDragging && 'opacity-40')}>
      <DealCard {...props} dragHandle={{ ...attributes, onKeyDown }} />
    </div>
  )
}

function DealCard({
  deal: d,
  stage,
  stages,
  showValue,
  staleDefault,
  onOpen,
  onMove,
  dragHandle,
  overlay,
}: {
  deal: Deal
  stage: Stage | undefined
  stages?: Stage[]
  showValue: boolean
  staleDefault?: number
  onOpen?: (id: string) => void
  onMove?: (deal: Deal, stageId: string) => void
  dragHandle?: Record<string, unknown>
  overlay?: boolean
}) {
  const memberName = useMemberName()
  const days = daysSince(d.stageEnteredAt)
  const stale = isStale(d, stage, staleDefault)
  return (
    <article
      aria-label={`${d.title}, ${d.contactName}`}
      className={cx('group relative rounded-lg border border-line bg-surface p-3 shadow-subtle transition-shadow hover:border-line-strong', overlay && 'rotate-1 shadow-pop')}
    >
      <div className="flex items-start gap-1.5">
        <button
          type="button"
          {...dragHandle}
          aria-label={`Arrastar ${d.title}`}
          aria-roledescription="negócio arrastável"
          className="relative z-10 -ml-1 mt-0.5 cursor-grab rounded p-0.5 text-faint hover:text-muted active:cursor-grabbing"
        >
          <GripVertical className="size-3.5" aria-hidden />
        </button>
        <button type="button" onClick={() => onOpen?.(d.id)} className="min-w-0 flex-1 text-left outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-[var(--crm-ring)]">
          <span className="block truncate text-[13.5px] font-medium text-fg">{d.title}</span>
          <span className="block truncate text-[12px] text-muted">{d.contactName}</span>
        </button>
        {stages && onMove && (
          <div className="relative z-10 -mt-1 -mr-1.5">
            <Menu
              label={`Mover ${d.title}`}
              items={[
                { type: 'label', label: 'Mover para…' },
                ...stages.map((s) => ({
                  label: s.name,
                  hint: s.id === d.stageId ? 'atual' : s.kind !== 'open' ? STAGE_KIND_LABELS[s.kind].toLowerCase() : undefined,
                  disabled: s.id === d.stageId,
                  icon: <ArrowRightLeft aria-hidden />,
                  onSelect: () => onMove(d, s.id),
                })),
              ]}
              trigger={(p) => (
                <IconButton {...p} label={`Mover ${d.title} para outra etapa`} size="sm" className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 sm:aria-expanded:opacity-100">
                  <MoreHorizontal className="size-4" aria-hidden />
                </IconButton>
              )}
            />
          </div>
        )}
      </div>
      {d.status === 'lost' && d.lostReason && (
        <p className="mt-1.5 truncate text-[12px] text-muted" title={d.lostReason}>
          Motivo: {d.lostReason}
        </p>
      )}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
        {showValue && d.valueCents !== undefined && <span className="tabular text-[13px] font-medium text-fg">{formatMoney(d.valueCents)}</span>}
        <span className="ml-auto flex shrink-0 items-center gap-2">
          {d.status === 'open' && (
            <Badge tone={stale ? 'warning' : 'neutral'} icon={<Clock className="size-3" aria-hidden />} className="shrink-0">
              <span title={stale ? `Parado há ${days} dias (limite da etapa: ${staleLimit(stage, staleDefault)})` : `Nesta etapa há ${days} dias`}>
                {stale ? `Parado ${days}d` : days === 0 ? 'Hoje' : `${days}d`}
              </span>
              <span className="sr-only">{stale ? ' (parado além do limite da etapa)' : ' nesta etapa'}</span>
            </Badge>
          )}
          <span className="shrink-0" title={`Responsável: ${memberName(d.ownerId)}`}>
            <Avatar name={d.ownerId ? memberName(d.ownerId, { you: false }) : '—'} size="xs" />
            <span className="sr-only">Responsável: {memberName(d.ownerId)}</span>
          </span>
        </span>
      </div>
    </article>
  )
}

function BoardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando funil">
      <Skeleton className="mb-6 h-7 w-32" />
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex w-[272px] shrink-0 flex-col gap-2 rounded-xl border border-line bg-sunken/70 p-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-[84px] w-full rounded-lg" />
            <Skeleton className="h-[84px] w-full rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  )
}
