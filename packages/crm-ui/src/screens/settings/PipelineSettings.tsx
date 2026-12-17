import type { Pipeline, PipelineInput, StageKind } from '@gl12/crm-contract'
import { useMutation } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, ChevronDown, KanbanSquare, MessageSquareText, Plus, Trash2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { SuggestedPipelineBadge } from '../../components/SuggestedPipelineBadge'
import { useInvalidateCompany, usePipelines } from '../../api/hooks'
import { useToast } from '../../components/toast-context'
import { Badge, Button, Card, CardHeader, Checkbox, EmptyState, ErrorState, Field, IconButton, InlineError, Input, Select, Skeleton, Textarea } from '../../components/ui'
import { cx } from '../../lib/cx'
import { useCompany, useCrmConfig } from '../../context/crm-context'
import { can } from '../../lib/permissions'
import { STAGE_KIND_LABELS } from '../../lib/pipeline'
import { useOnChange } from '../../lib/useOnChange'

type DraftStage = { key: string; id?: string; name: string; kind: StageKind; staleDays: string; messageTemplate: string }
type Draft = { name: string; isDefault: boolean; stages: DraftStage[] }

let seq = 0
const newKey = () => `n${++seq}`

const toDraft = (p: Pipeline): Draft => ({
  name: p.name,
  isDefault: p.isDefault,
  stages: p.stages.map((s) => ({ key: s.id, id: s.id, name: s.name, kind: s.kind, staleDays: s.staleDays !== undefined ? String(s.staleDays) : '', messageTemplate: s.messageTemplate ?? '' })),
})

/** Estrutura mínima para um funil novo: a pessoa renomeia e completa. */
const blankDraft = (): Draft => ({
  name: '',
  isDefault: false,
  stages: [
    { key: newKey(), name: 'Novo contato', kind: 'open', staleDays: '', messageTemplate: '' },
    { key: newKey(), name: 'Ganho', kind: 'won', staleDays: '', messageTemplate: '' },
    { key: newKey(), name: 'Perdido', kind: 'lost', staleDays: '', messageTemplate: '' },
  ],
})

/** Limites iguais aos do servidor (packages/crm-core/src/validate.ts). */
export const MAX_STAGES = 20

function validatePipeline(d: Draft): { form?: string; name?: string; stages: Record<string, string> } {
  const out: { form?: string; name?: string; stages: Record<string, string> } = { stages: {} }
  if (!d.name.trim()) out.name = 'Dê um nome ao funil.'
  const seen = new Set<string>()
  for (const s of d.stages) {
    const n = s.name.trim().toLowerCase()
    if (!n) out.stages[s.key] = 'A etapa precisa de nome.'
    else if (seen.has(n)) out.stages[s.key] = 'Já existe uma etapa com esse nome.'
    else if (s.staleDays && (!/^\d+$/.test(s.staleDays) || Number(s.staleDays) < 1 || Number(s.staleDays) > 365)) out.stages[s.key] = 'Dias parado: número de 1 a 365.'
    seen.add(n)
  }
  const kinds = new Set(d.stages.map((s) => s.kind))
  if (!kinds.has('open') || !kinds.has('won') || !kinds.has('lost')) out.form = 'O funil precisa de ao menos uma etapa em andamento, uma de ganho e uma de perda.'
  else if (d.stages.length > MAX_STAGES) out.form = `O funil pode ter no máximo ${MAX_STAGES} etapas.`
  return out
}

export function PipelineSettings() {
  const pipelines = usePipelines()
  const { role } = useCompany()
  const editable = can(role, 'pipeline.manage')
  const [selected, setSelected] = useState<string | 'new' | null>(null)

  if (pipelines.isPending) return <Skeleton className="h-64 w-full rounded-xl" />
  if (pipelines.isError) return <Card><ErrorState error={pipelines.error} onRetry={() => void pipelines.refetch()} /></Card>

  const list = pipelines.data
  const current = selected === 'new' ? null : list.find((p) => p.id === selected) ?? list.find((p) => p.isDefault) ?? list[0] ?? null
  const mode: 'new' | 'edit' | 'none' = selected === 'new' ? 'new' : current ? 'edit' : 'none'

  return (
    <div className="flex flex-col gap-4">
      {(list.length > 1 || editable) && (
        <div className="flex flex-wrap items-center gap-2">
          {list.length > 0 && (
            <Select aria-label="Escolher funil" value={mode === 'new' ? '' : (current?.id ?? '')} onChange={(e) => setSelected(e.target.value)} className="w-auto min-w-48" disabled={mode === 'new'}>
              {mode === 'new' && <option value="">Novo funil</option>}
              {list.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {p.isDefault ? ' (padrão)' : ''}
                </option>
              ))}
            </Select>
          )}
          {editable && mode !== 'new' && (
            <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setSelected('new')}>
              Novo funil
            </Button>
          )}
        </div>
      )}
      {mode === 'none' ? (
        <Card>
          <EmptyState icon={<KanbanSquare aria-hidden />} title="Nenhum funil ainda" description={editable ? 'Crie o funil com as etapas do seu processo de venda.' : 'Um administrador precisa criar o funil.'} actions={editable ? <Button variant="primary" onClick={() => setSelected('new')}>Criar funil</Button> : undefined} />
        </Card>
      ) : (
        <PipelineEditor
          key={mode === 'new' ? 'new' : current!.id}
          pipeline={mode === 'new' ? null : current}
          editable={editable}
          onDone={(id) => setSelected(id)}
          onCancelNew={() => setSelected(null)}
        />
      )}
    </div>
  )
}

function PipelineEditor({ pipeline, editable, onDone, onCancelNew }: { pipeline: Pipeline | null; editable: boolean; onDone: (id: string) => void; onCancelNew: () => void }) {
  const { client } = useCrmConfig()
  const toast = useToast()
  const invalidate = useInvalidateCompany()
  const [draft, setDraft] = useState<Draft>(() => (pipeline ? toDraft(pipeline) : blankDraft()))
  const [attempted, setAttempted] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  useOnChange(pipeline, (p) => {
    if (p) setDraft(toDraft(p))
  })

  const errors = attempted ? validatePipeline(draft) : { stages: {} as Record<string, string> }
  const dirty = pipeline ? JSON.stringify(toDraft(pipeline)) !== JSON.stringify(draft) : true

  const save = useMutation({
    mutationFn: (input: PipelineInput) => (pipeline ? client.pipelines.update(pipeline.id, input) : client.pipelines.create(input)),
    onSuccess: (p) => {
      void invalidate('pipelines')
      void invalidate('deals')
      void invalidate('dashboard')
      toast.success(pipeline ? 'Funil salvo.' : 'Funil criado.')
      setAttempted(false)
      onDone(p.id)
    },
  })

  const setStage = (key: string, patch: Partial<DraftStage>) => setDraft((d) => ({ ...d, stages: d.stages.map((s) => (s.key === key ? { ...s, ...patch } : s)) }))
  const move = (i: number, dir: -1 | 1) =>
    setDraft((d) => {
      const stages = [...d.stages]
      const j = i + dir
      if (j < 0 || j >= stages.length) return d
      ;[stages[i], stages[j]] = [stages[j]!, stages[i]!]
      return { ...d, stages }
    })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setAttempted(true)
    const v = validatePipeline(draft)
    if (v.form || v.name || Object.keys(v.stages).length) return
    save.mutate({
      name: draft.name.trim(),
      isDefault: draft.isDefault,
      stages: draft.stages.map((s) => ({
        ...(s.id ? { id: s.id } : {}),
        name: s.name.trim(),
        kind: s.kind,
        ...(s.staleDays ? { staleDays: Number(s.staleDays) } : {}),
        ...(s.messageTemplate.trim() ? { messageTemplate: s.messageTemplate.trim() } : {}),
      })),
    })
  }

  return (
    <Card as="section">
      <CardHeader
        title={pipeline ? 'Etapas do funil' : 'Novo funil'}
        description={
          pipeline?.suggested
            ? 'Este funil veio como sugestão. Ajuste nomes, ordem e tipos ao jeito que vocês vendem. Depois de salvar, o selo de sugestão some.'
            : 'A ordem das etapas é a ordem das colunas no kanban. “Dias parado” e o modelo de mensagem alimentam as próximas melhores ações.'
        }
        actions={pipeline?.suggested ? <SuggestedPipelineBadge /> : undefined}
      />
      <form onSubmit={submit} noValidate className="flex flex-col gap-5 px-4 py-5 sm:px-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <Field label="Nome do funil" required error={errors.name}>
            {(p) => <Input {...p} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} disabled={!editable} maxLength={60} />}
          </Field>
          <Checkbox label="Funil padrão" checked={draft.isDefault} onChange={(e) => setDraft({ ...draft, isDefault: e.target.checked })} disabled={!editable || pipeline?.isDefault} className="sm:mb-2.5" />
        </div>

        <ol className="flex flex-col gap-2" aria-label="Etapas">
          {draft.stages.map((s, i) => {
            const err = errors.stages[s.key]
            const open = expanded === s.key
            return (
              <li key={s.key} className={cx('rounded-lg border bg-surface', err ? 'border-danger' : 'border-line')}>
                <div className="flex flex-wrap items-center gap-2 p-2 sm:flex-nowrap">
                  <span className="tabular w-5 shrink-0 text-center text-[12px] text-muted" aria-hidden>
                    {i + 1}
                  </span>
                  <Input aria-label={`Nome da etapa ${i + 1}`} value={s.name} onChange={(e) => setStage(s.key, { name: e.target.value })} disabled={!editable} invalid={Boolean(err)} className="min-w-0 flex-1 basis-40" maxLength={40} />
                  <Select aria-label={`Tipo da etapa ${s.name || i + 1}`} value={s.kind} onChange={(e) => setStage(s.key, { kind: e.target.value as StageKind })} disabled={!editable} className="w-40 shrink-0">
                    {(['open', 'won', 'lost'] as const).map((k) => (
                      <option key={k} value={k}>
                        {STAGE_KIND_LABELS[k]}
                      </option>
                    ))}
                  </Select>
                  <div className="ml-auto flex items-center">
                    <IconButton label={open ? 'Fechar detalhes da etapa' : 'Dias parado e mensagem da etapa'} size="sm" onClick={() => setExpanded(open ? null : s.key)} aria-expanded={open}>
                      {s.messageTemplate || s.staleDays ? <MessageSquareText className="size-4 text-accent-text" aria-hidden /> : <ChevronDown className={cx('size-4 transition-transform', open && 'rotate-180')} aria-hidden />}
                    </IconButton>
                    {editable && (
                      <>
                        <IconButton label={`Subir ${s.name}`} size="sm" disabled={i === 0} onClick={() => move(i, -1)}>
                          <ArrowUp className="size-4" aria-hidden />
                        </IconButton>
                        <IconButton label={`Descer ${s.name}`} size="sm" disabled={i === draft.stages.length - 1} onClick={() => move(i, 1)}>
                          <ArrowDown className="size-4" aria-hidden />
                        </IconButton>
                        <IconButton label={`Remover ${s.name}`} size="sm" disabled={draft.stages.length <= 3} onClick={() => setDraft((d) => ({ ...d, stages: d.stages.filter((x) => x.key !== s.key) }))}>
                          <Trash2 className="size-4" aria-hidden />
                        </IconButton>
                      </>
                    )}
                  </div>
                </div>
                {err && <p role="alert" className="px-9 pb-2 text-[13px] text-danger">{err}</p>}
                {open && (
                  <div className="grid gap-3 border-t border-line px-3 py-3 sm:grid-cols-[140px_1fr] sm:pl-9">
                    <Field label="Dias parado" hint="Vazio = padrão da empresa.">
                      {(p) => <Input {...p} type="number" min={1} max={365} value={s.staleDays} onChange={(e) => setStage(s.key, { staleDays: e.target.value })} disabled={!editable || s.kind !== 'open'} />}
                    </Field>
                    <Field label="Modelo de mensagem" hint="Variáveis: {nome}, {empresa}, {responsavel}. Vira um rascunho para você copiar. Nunca é enviado sozinho.">
                      {(p) => <Textarea {...p} rows={2} maxLength={1000} value={s.messageTemplate} onChange={(e) => setStage(s.key, { messageTemplate: e.target.value })} disabled={!editable} />}
                    </Field>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
        {editable && (
          <Button className="self-start" disabled={draft.stages.length >= MAX_STAGES} title={draft.stages.length >= MAX_STAGES ? `Limite de ${MAX_STAGES} etapas` : undefined} icon={<Plus className="size-4" aria-hidden />} onClick={() => {
            const key = newKey()
            setDraft((d) => {
              const firstClosed = d.stages.findIndex((s) => s.kind !== 'open')
              const stages = [...d.stages]
              stages.splice(firstClosed === -1 ? stages.length : firstClosed, 0, { key, name: '', kind: 'open', staleDays: '', messageTemplate: '' })
              return { ...d, stages }
            })
          }}>
            Adicionar etapa
          </Button>
        )}
        <div className="flex flex-wrap gap-1.5 text-[12px] text-muted">
          <Badge tone="accent">Em andamento</Badge> negócio aberto · <Badge tone="success">Ganho</Badge> venda fechada · <Badge tone="danger">Perdido</Badge> pede motivo
        </div>
        {errors.form && <InlineError>{errors.form}</InlineError>}
        {save.error && <InlineError>{(save.error as Error).message}</InlineError>}
        {editable && (
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            {pipeline ? (
              <Button onClick={() => setDraft(toDraft(pipeline))} disabled={!dirty || save.isPending}>
                Desfazer
              </Button>
            ) : (
              <Button onClick={onCancelNew}>Cancelar</Button>
            )}
            <Button type="submit" variant="primary" loading={save.isPending} disabled={!dirty}>
              {pipeline ? 'Salvar funil' : 'Criar funil'}
            </Button>
          </div>
        )}
      </form>
    </Card>
  )
}
