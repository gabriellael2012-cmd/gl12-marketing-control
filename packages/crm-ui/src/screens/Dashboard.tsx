import { CHANNEL_LABELS, type Dashboard } from '@gl12/crm-contract'
import { AlarmClock, CalendarClock, Hourglass, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDashboard, usePipelines, useSettings } from '../api/hooks'
import { Card, CardHeader, ErrorState, PageHeader, Skeleton } from '../components/ui'
import { cx } from '../lib/cx'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { formatDateTime, formatInt, formatMoney } from '../lib/format'
import { canSeeValues } from '../lib/permissions'
import { defaultPipeline } from '../lib/pipeline'

/** Painel: só números reais do sistema. Sem dado = 0 / lista vazia, sem estimativa. */
export function DashboardScreen() {
  const dash = useDashboard()
  const { role } = useCompany()
  const settings = useSettings()
  const showValue = canSeeValues(role, settings.data)

  return (
    <div className="mx-auto w-full max-w-6xl">
      <PageHeader
        title="Painel"
        description={
          role === 'atendente'
            ? `Seus números: o que está com você e o que está sem dono.${dash.data ? ` Atualizado em ${formatDateTime(dash.data.generatedAt)}.` : ''}`
            : dash.data
              ? `Números do CRM, atualizados em ${formatDateTime(dash.data.generatedAt)}. Nada aqui é estimativa.`
              : 'Números do CRM. Nada aqui é estimativa.'
        }
      />
      {dash.isPending ? (
        <DashSkeleton />
      ) : dash.isError ? (
        <Card>
          <ErrorState error={dash.error} onRetry={() => void dash.refetch()} />
        </Card>
      ) : (
        <DashboardBody d={dash.data} showValue={showValue && !dash.data.valuesHidden} valuesHidden={Boolean(dash.data.valuesHidden) || !showValue} />
      )}
    </div>
  )
}

function Stat({ label, value, hint, icon, tone, onClick }: { label: string; value: number; hint?: string; icon: ReactNode; tone?: 'danger' | 'warning'; onClick?: () => void }) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={cx('flex flex-col rounded-xl border border-line bg-surface p-4 text-left shadow-subtle', onClick && 'transition-colors hover:border-line-strong hover:bg-hover')}
    >
      <span className="flex items-center gap-2 text-[13px] text-muted">
        <span className={cx('[&>svg]:size-4', tone === 'danger' && value > 0 ? 'text-danger' : tone === 'warning' && value > 0 ? 'text-warning' : '')} aria-hidden>
          {icon}
        </span>
        {label}
      </span>
      <span className="tabular mt-2 text-[28px] leading-none font-semibold tracking-tight text-fg">{formatInt(value)}</span>
      {hint && <span className="mt-1.5 text-[12px] text-muted">{hint}</span>}
    </Tag>
  )
}

/** Barras horizontais de uma série só (uma cor), com rótulo e número sempre visíveis. */
function BarList({ rows, empty, caption }: { rows: Array<{ key: string; label: ReactNode; value: number; extra?: ReactNode; muted?: boolean }>; empty: string; caption: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  if (!rows.length || rows.every((r) => r.value === 0)) return <p className="px-4 py-6 text-center text-[13px] text-muted sm:px-5">{empty}</p>
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className="group" title={`${typeof r.label === 'string' ? r.label : ''}: ${formatInt(r.value)}`}>
            <th scope="row" className="w-[42%] max-w-0 py-1.5 pr-3 pl-4 text-left font-normal sm:pl-5">
              <span className={cx('block truncate text-[13px]', r.muted ? 'text-muted' : 'text-fg')}>{r.label}</span>
            </th>
            <td className="py-1.5 pr-3" aria-hidden>
              <div className="h-2 rounded-full bg-sunken">
                <div className={cx('h-2 rounded-full', r.muted ? 'bg-line-strong' : 'bg-accent')} style={{ width: `${r.value ? Math.max(3, (r.value / max) * 100) : 0}%` }} />
              </div>
            </td>
            <td className="tabular w-12 py-1.5 pr-4 text-right text-[13px] font-medium text-fg sm:pr-5">{formatInt(r.value)}</td>
            {r.extra !== undefined && <td className="tabular hidden py-1.5 pr-4 text-right text-[12px] whitespace-nowrap text-muted sm:table-cell sm:pr-5">{r.extra}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function DashboardBody({ d, showValue, valuesHidden }: { d: Dashboard; showValue: boolean; valuesHidden: boolean }) {
  const { path } = useCrmConfig()
  const navigate = useNavigate()
  const pipelines = usePipelines()
  const pipeline = defaultPipeline(pipelines.data)
  const stageRows = pipeline
    ? pipeline.stages.map((s) => {
        const row = d.dealsByStage.find((x) => x.pipelineId === pipeline.id && x.stageId === s.id)
        return { key: s.id, label: s.name, value: row?.count ?? 0, extra: showValue && row?.valueCents ? formatMoney(row.valueCents, { compact: true }) : undefined, muted: s.kind === 'lost' }
      })
    : d.dealsByStage.map((x) => ({ key: `${x.pipelineId}:${x.stageId}`, label: x.stageName, value: x.count, extra: showValue && x.valueCents ? formatMoney(x.valueCents, { compact: true }) : undefined, muted: x.kind === 'lost' }))

  const sources = [...d.bySource].sort((a, b) => (a.contentSourceId === '' ? 1 : b.contentSourceId === '' ? -1 : b.contacts - a.contacts))
  const channels = [...d.byChannel].sort((a, b) => b.contacts - a.contacts)

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Contatos" value={d.contacts.total} hint={`+${formatInt(d.contacts.last7d)} em 7 dias · +${formatInt(d.contacts.last30d)} em 30`} icon={<Users />} onClick={() => navigate(path('contatos'))} />
        <Stat label="Tarefas atrasadas" value={d.tasks.overdue} tone="danger" icon={<AlarmClock />} onClick={() => navigate(path())} />
        <Stat label="Tarefas para hoje" value={d.tasks.today} icon={<CalendarClock />} onClick={() => navigate(path())} />
        <Stat label="Negócios parados" value={d.staleDeals} tone="warning" hint="Acima do limite de dias da etapa" icon={<Hourglass />} onClick={() => navigate(path('funil'))} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title={pipeline ? `Funil: ${pipeline.name}` : 'Negócios por etapa'} description={showValue ? 'Quantidade por etapa; valor só quando informado.' : valuesHidden ? 'Quantidade de negócios por etapa · valores ocultos para o seu papel.' : 'Quantidade de negócios por etapa.'} />
          <div className="py-3">
            <BarList rows={stageRows} empty="Nenhum negócio ainda." caption="Negócios por etapa" />
          </div>
        </Card>
        <Card>
          <CardHeader title="Contatos por canal" />
          <div className="py-3">
            <BarList rows={channels.map((c) => ({ key: c.channel, label: CHANNEL_LABELS[c.channel] ?? c.channel, value: c.contacts }))} empty="Nenhum contato ainda." caption="Contatos por canal de origem" />
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Origem por vídeo" description={`Quantos contatos e vendas vieram de cada vídeo ou post. Só conta o que foi registrado; “Sem origem” são contatos sem essa informação.${valuesHidden ? ' Valores ocultos.' : ''}`} />
        {sources.every((s) => s.contacts === 0 && s.wonDeals === 0) ? (
          <p className="px-4 py-6 text-center text-[13px] text-muted sm:px-5">Nenhum contato com origem registrada ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">Contatos e negócios ganhos por origem de conteúdo</caption>
              <thead>
                <tr className="border-b border-line text-[12px] text-muted">
                  <th scope="col" className="py-2 pr-3 pl-4 text-left font-medium sm:pl-5">Origem</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Contatos</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Ganhos</th>
                  {showValue && <th scope="col" className="py-2 pr-4 pl-3 text-right font-medium sm:pr-5">Valor ganho</th>}
                </tr>
              </thead>
              <tbody>
                {sources.map((s) => (
                  <tr key={s.contentSourceId || '_none'} className="border-b border-line last:border-0">
                    <th scope="row" className={cx('max-w-[280px] truncate py-2.5 pr-3 pl-4 text-left font-normal sm:pl-5', s.contentSourceId ? 'text-fg' : 'text-muted italic')}>
                      {s.contentSourceId ? s.name : 'Sem origem'}
                    </th>
                    <td className="tabular px-3 py-2.5 text-right text-fg">{formatInt(s.contacts)}</td>
                    <td className="tabular px-3 py-2.5 text-right text-fg">{formatInt(s.wonDeals)}</td>
                    {showValue && <td className="tabular py-2.5 pr-4 pl-3 text-right text-fg sm:pr-5">{s.wonValueCents ? formatMoney(s.wonValueCents) : <span className="text-muted">—</span>}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

function DashSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Carregando painel">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-[104px] rounded-xl" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  )
}
