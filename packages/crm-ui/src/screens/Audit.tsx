import type { AuditEntry } from '@gl12/crm-contract'
import { useInfiniteQuery } from '@tanstack/react-query'
import { ChevronDown, Lock, ScrollText } from 'lucide-react'
import { useMemo, useState } from 'react'
import { keys, useCid, useMemberName } from '../api/hooks'
import { Badge, Button, Card, EmptyState, ErrorState, PageHeader, Skeleton } from '../components/ui'
import { cx } from '../lib/cx'
import { useCrmConfig } from '../context/crm-context'
import { formatDateTime } from '../lib/format'

const COLLECTIONS: Record<string, string> = {
  crm_contacts: 'Contato',
  crm_deals: 'Negócio',
  crm_pipelines: 'Funil',
  crm_activities: 'Atividade',
  crm_content_sources: 'Origem de conteúdo',
  crm_tasks: 'Tarefa',
  crm_suggestions: 'Sugestão',
  crm_settings: 'Configurações',
  crm_members: 'Membro',
  crm_invites: 'Convite',
  companies: 'Empresa',
  crm_companies: 'Empresa',
  users: 'Usuário',
  crm_exports: 'Exportação (LGPD)',
  crm_imports: 'Importação',
  crm_sessions: 'Sessões (sair de todos os aparelhos)',
}
const ACTIONS: Record<AuditEntry['action'], { label: string; tone: 'success' | 'info' | 'danger' }> = {
  create: { label: 'Criou', tone: 'success' },
  update: { label: 'Alterou', tone: 'info' },
  delete: { label: 'Apagou', tone: 'danger' },
}
export const PERSONAL = '[dado pessoal]'

/** Nomes amigáveis dos campos mais comuns; o nome técnico aparece quando não houver tradução. */
const FIELD_LABELS: Record<string, string> = {
  name: 'Nome',
  title: 'Título',
  phone: 'Telefone',
  email: 'E-mail',
  instagram: 'Instagram',
  companyName: 'Empresa',
  jobTitle: 'Cargo',
  city: 'Cidade',
  channel: 'Canal',
  tags: 'Etiquetas',
  consent: 'Consentimento',
  ownerId: 'Responsável',
  contentSourceId: 'Origem de conteúdo',
  contactId: 'Contato',
  pipelineId: 'Funil',
  stageId: 'Etapa',
  stages: 'Etapas',
  status: 'Situação',
  valueCents: 'Valor (centavos)',
  lostReason: 'Motivo de perda',
  dueAt: 'Prazo',
  doneAt: 'Concluída em',
  role: 'Papel',
  kind: 'Tipo',
  active: 'Ativa',
  isDefault: 'Padrão',
  branding: 'Marca',
  lostReasons: 'Motivos de perda',
  hideValuesFromAtendente: 'Esconder valores do atendente',
  body: 'Texto',
  type: 'Tipo',
}

function Value({ v }: { v: unknown }) {
  if (v === PERSONAL)
    return (
      <Badge icon={<Lock className="size-3" aria-hidden />} className="font-normal">
        dado pessoal
      </Badge>
    )
  if (v === null || v === undefined || v === '') return <span className="text-faint">vazio</span>
  if (Array.isArray(v) && v.length === 0) return <span className="text-faint">nenhum</span>
  if (typeof v === 'boolean') return <span className="text-fg">{v ? 'sim' : 'não'}</span>
  if (typeof v === 'object') return <code className="font-mono text-[12px] break-all text-fg">{JSON.stringify(v)}</code>
  return <span className="break-all text-fg">{String(v)}</span>
}

/** Campos que mudaram (ou todos, em criação/remoção). */
function diffFields(e: AuditEntry): Array<{ field: string; before: unknown; after: unknown }> {
  const b = e.before ?? {}
  const a = e.after ?? {}
  const fields = Array.from(new Set([...Object.keys(b), ...Object.keys(a)])).filter((f) => !['updatedAt', 'createdAt', 'companyId', 'createdBy', 'id'].includes(f))
  return fields.filter((f) => e.action !== 'update' || JSON.stringify(b[f]) !== JSON.stringify(a[f])).map((f) => ({ field: f, before: b[f], after: a[f] }))
}

export function AuditScreen() {
  const { client } = useCrmConfig()
  const cid = useCid()
  const memberName = useMemberName()
  const q = useInfiniteQuery({
    queryKey: keys.audit(cid),
    queryFn: ({ pageParam }) => client.audit(pageParam ?? undefined),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.next,
  })
  const items = useMemo(() => q.data?.pages.flatMap((p) => p.items) ?? [], [q.data])

  return (
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader title="Auditoria" description="Quem fez o quê e quando. Dados pessoais aparecem mascarados; o registro não pode ser editado." />
      <Card className="overflow-hidden">
        {q.isPending ? (
          <div className="flex flex-col gap-3 p-5" aria-busy="true" aria-label="Carregando auditoria">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : q.isError ? (
          <ErrorState error={q.error} onRetry={() => void q.refetch()} />
        ) : !items.length ? (
          <EmptyState icon={<ScrollText aria-hidden />} title="Nenhum registro ainda" description="Cada criação, alteração e exclusão no CRM aparece aqui." />
        ) : (
          <ul className="divide-y divide-line">
            {items.map((e) => (
              <AuditRow key={e.id} e={e} actor={memberName(e.actorUid)} />
            ))}
          </ul>
        )}
      </Card>
      {q.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button onClick={() => void q.fetchNextPage()} loading={q.isFetchingNextPage}>
            Carregar mais
          </Button>
        </div>
      )}
    </div>
  )
}

function AuditRow({ e, actor }: { e: AuditEntry; actor: string }) {
  const [open, setOpen] = useState(false)
  const changes = diffFields(e)
  const a = ACTIONS[e.action] ?? ACTIONS.update
  const id = `audit-${e.id}`
  return (
    <li>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={id} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-hover sm:px-5">
        <Badge tone={a.tone}>{a.label}</Badge>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-fg">
            {COLLECTIONS[e.collection] ?? e.collection} <span className="font-mono text-[12px] text-muted">{e.docId.slice(0, 10)}</span>
          </span>
          <span className="block truncate text-[12px] text-muted">
            {actor} · {formatDateTime(e.at)}
          </span>
        </span>
        <span className="hidden text-[12px] text-muted sm:inline">{changes.length ? `${changes.length} ${changes.length === 1 ? 'campo' : 'campos'}` : ''}</span>
        <ChevronDown className={cx('size-4 text-muted transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div id={id} className="border-t border-line bg-sunken/50 px-4 py-3 sm:px-5">
          {changes.length ? (
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-left text-[12px] text-muted">
                  <th scope="col" className="w-1/4 pb-1.5 font-medium">Campo</th>
                  {e.action !== 'create' && <th scope="col" className="pb-1.5 font-medium">Antes</th>}
                  {e.action !== 'delete' && <th scope="col" className="pb-1.5 font-medium">Depois</th>}
                </tr>
              </thead>
              <tbody>
                {changes.map((c) => (
                  <tr key={c.field} className="align-top">
                    <th scope="row" className="py-1 pr-3 text-left text-[13px] font-normal text-muted" title={c.field}>
                      {FIELD_LABELS[c.field] ?? <span className="font-mono text-[12px]">{c.field}</span>}
                    </th>
                    {e.action !== 'create' && <td className="py-1 pr-3"><Value v={c.before} /></td>}
                    {e.action !== 'delete' && <td className="py-1"><Value v={c.after} /></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-[13px] text-muted">Sem campos registrados.</p>
          )}
          <p className="mt-2 font-mono text-[11px] text-faint">id {e.docId}</p>
        </div>
      )}
    </li>
  )
}
