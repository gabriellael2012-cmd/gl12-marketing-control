import { CHANNEL_LABELS, CHANNELS, type Channel, type Contact, type ContactListQuery } from '@gl12/crm-contract'
import { ChevronRight, FileUp, Search, SlidersHorizontal, UserPlus, Users, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useContactsInfinite, useContentSources, useMemberName, useMembers, useSettings } from '../api/hooks'
import { Avatar, Badge, Button, Card, EmptyState, ErrorState, Input, PageHeader, Select, Skeleton } from '../components/ui'
import { cx } from '../lib/cx'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { formatDateShort, formatPhone } from '../lib/format'
import { can } from '../lib/permissions'
import { useDebounced } from '../lib/useDebounced'
import { memberLabel } from '../lib/member'

/** Páginas vazias seguidas que a tela busca sozinha antes de perguntar se continua. */
export const AUTO_SEARCH_PAGES = 5

export function ContactsScreen() {
  const { path, user } = useCrmConfig()
  const { role } = useCompany()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const debouncedQ = useDebounced(q.trim(), 200)
  const [showFilters, setShowFilters] = useState(false)
  const settings = useSettings()
  const sources = useContentSources()
  const members = useMembers()
  const memberName = useMemberName()

  const filters: Omit<ContactListQuery, 'after'> = {
    q: debouncedQ || undefined,
    tag: params.get('etiqueta') || undefined,
    channel: (params.get('canal') as Channel) || undefined,
    contentSourceId: params.get('origem') ?? undefined,
    ownerId: params.get('dono') ?? undefined,
  }
  const activeFilterCount = [filters.tag, filters.channel, filters.contentSourceId, filters.ownerId].filter((x) => x !== undefined).length
  const hasAnyFilter = Boolean(filters.q) || activeFilterCount > 0

  useEffect(() => {
    const next = new URLSearchParams(params)
    if (debouncedQ) next.set('q', debouncedQ)
    else next.delete('q')
    if (next.toString() !== params.toString()) setParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ])

  const setFilter = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value === null) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }
  const clearAll = () => {
    setQ('')
    setParams(new URLSearchParams(), { replace: true })
  }

  const list = useContactsInfinite(filters)
  const items = useMemo(() => list.data?.pages.flatMap((p) => p.items) ?? [], [list.data])
  // Com filtros combinados o servidor lê no máximo 1000 contatos por página: uma página pode vir vazia e ainda
  // ter `next`. Continua sozinho até AUTO_SEARCH_PAGES páginas vazias seguidas; depois a pessoa decide.
  const pages = list.data?.pages ?? []
  let emptyTail = 0
  for (let i = pages.length - 1; i >= 0 && pages[i]!.items.length === 0; i--) emptyTail++
  const filtersKey = JSON.stringify(filters)
  const [searchBudget, setSearchBudget] = useState({ key: filtersKey, pages: AUTO_SEARCH_PAGES })
  const budget = searchBudget.key === filtersKey ? searchBudget.pages : AUTO_SEARCH_PAGES
  const canAutoSearch = list.hasNextPage && emptyTail > 0 && emptyTail < budget && !list.isPlaceholderData && !list.isError
  const { fetchNextPage, isFetchingNextPage } = list
  useEffect(() => {
    if (canAutoSearch && !isFetchingNextPage) void fetchNextPage()
  }, [canAutoSearch, isFetchingNextPage, fetchNextPage, pages.length])
  const searching = items.length === 0 && list.hasNextPage && (canAutoSearch || isFetchingNextPage)
  const searchPaused = items.length === 0 && list.hasNextPage && !searching
  const continueSearching = () => {
    setSearchBudget({ key: filtersKey, pages: emptyTail + AUTO_SEARCH_PAGES })
    void fetchNextPage()
  }
  const sourceName = useMemo(() => new Map((sources.data ?? []).map((s) => [s.id, s.name])), [sources.data])

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader
        title="Contatos"
        description="Todas as pessoas e empresas com quem você conversa."
        actions={
          <>
            {can(role, 'contact.import') && (
              <Button icon={<FileUp className="size-4" aria-hidden />} onClick={() => navigate(path('importar'))}>
                Importar CSV
              </Button>
            )}
            <Button variant="primary" icon={<UserPlus className="size-4" aria-hidden />} onClick={() => navigate(path('contatos/novo'))}>
              Novo contato
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por nome, telefone, e-mail ou @instagram"
              aria-label="Buscar contatos"
              className="pl-9"
            />
            {q && (
              <button type="button" aria-label="Limpar busca" onClick={() => setQ('')} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted hover:text-fg">
                <X className="size-3.5" aria-hidden />
              </button>
            )}
          </div>
          <Button
            className="md:hidden"
            onClick={() => setShowFilters((s) => !s)}
            aria-expanded={showFilters}
            aria-controls="contact-filters"
            icon={<SlidersHorizontal className="size-4" aria-hidden />}
          >
            Filtros{activeFilterCount ? ` (${activeFilterCount})` : ''}
          </Button>
        </div>
        <div id="contact-filters" className={cx('grid grid-cols-2 gap-2 md:flex md:flex-wrap', !showFilters && 'hidden md:flex')}>
          <Select aria-label="Filtrar por etiqueta" value={filters.tag ?? ''} onChange={(e) => setFilter('etiqueta', e.target.value || null)} className="md:w-44">
            <option value="">Todas as etiquetas</option>
            {(settings.data?.tags ?? []).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
          <Select aria-label="Filtrar por canal" value={filters.channel ?? ''} onChange={(e) => setFilter('canal', e.target.value || null)} className="md:w-40">
            <option value="">Todos os canais</option>
            {CHANNELS.map((c) => (
              <option key={c} value={c}>
                {CHANNEL_LABELS[c]}
              </option>
            ))}
          </Select>
          <Select aria-label="Filtrar por origem de conteúdo" value={filters.contentSourceId ?? '*'} onChange={(e) => setFilter('origem', e.target.value === '*' ? null : e.target.value)} className="md:w-48">
            <option value="*">Todas as origens</option>
            <option value="">Sem origem (não sei)</option>
            {(sources.data ?? []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
          <Select aria-label="Filtrar por responsável" value={filters.ownerId ?? '*'} onChange={(e) => setFilter('dono', e.target.value === '*' ? null : e.target.value)} className="md:w-52">
            <option value="*">Qualquer responsável</option>
            <option value={user.uid}>Meus contatos</option>
            <option value="">Sem responsável</option>
            {(members.data ?? [])
              .filter((m) => m.uid !== user.uid)
              .map((m) => (
                <option key={m.uid} value={m.uid}>
                  {memberLabel(m, 'Membro')}
                </option>
              ))}
          </Select>
          {activeFilterCount > 0 && (
            <Button variant="ghost" size="md" onClick={clearAll} className="col-span-2 md:col-span-1">
              Limpar filtros
            </Button>
          )}
        </div>
        {filters.q && <p className="text-[12px] text-muted">A busca por nome procura pelo início do nome (sem acento). Telefone, e-mail e @ buscam o valor exato.</p>}
      </div>

      <Card className="overflow-hidden">
        {list.isPending ? (
          <ListSkeleton />
        ) : list.isError ? (
          <ErrorState error={list.error} onRetry={() => void list.refetch()} />
        ) : searching ? (
          <div role="status" className="flex items-center justify-center gap-2 px-5 py-12 text-sm text-muted">
            <Search className="size-4" aria-hidden /> Procurando…
          </div>
        ) : searchPaused ? (
          <EmptyState
            icon={<Search aria-hidden />}
            title="Ainda não encontramos"
            description="Já olhamos uma boa parte dos contatos e nada combinou com a busca e os filtros até agora. Ainda há contatos para olhar."
            actions={
              <>
                <Button variant="primary" onClick={continueSearching}>Continuar procurando</Button>
                <Button onClick={clearAll}>Limpar busca e filtros</Button>
              </>
            }
          />
        ) : items.length === 0 ? (
          hasAnyFilter ? (
            <EmptyState icon={<Search aria-hidden />} title="Nenhum contato encontrado" description="Nada corresponde à busca ou aos filtros." actions={<Button onClick={clearAll}>Limpar busca e filtros</Button>} />
          ) : (
            <EmptyState
              icon={<Users aria-hidden />}
              title="Nenhum contato ainda"
              description="Adicione o primeiro contato ou importe uma planilha CSV."
              actions={
                <>
                  <Button variant="primary" icon={<UserPlus className="size-4" aria-hidden />} onClick={() => navigate(path('contatos/novo'))}>
                    Adicionar contato
                  </Button>
                  {can(role, 'contact.import') && (
                    <Button icon={<FileUp className="size-4" aria-hidden />} onClick={() => navigate(path('importar'))}>
                      Importar CSV
                    </Button>
                  )}
                </>
              }
            />
          )
        ) : (
          <>
            {/* tabela (tablet/desktop) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Lista de contatos</caption>
                <thead>
                  <tr className="border-b border-line text-[12px] font-medium text-muted">
                    <th scope="col" className="py-2.5 pr-3 pl-5 font-medium">Nome</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Contato</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Canal</th>
                    <th scope="col" className="hidden px-3 py-2.5 font-medium xl:table-cell">Origem</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Etiquetas</th>
                    <th scope="col" className="hidden px-3 py-2.5 font-medium lg:table-cell">Responsável</th>
                    <th scope="col" className="py-2.5 pr-5 pl-3 text-right font-medium">Criado</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c.id} className="group border-b border-line last:border-0 hover:bg-hover/60">
                      <td className="py-2.5 pr-3 pl-5">
                        <Link to={path(`contatos/${c.id}`)} className="flex items-center gap-2.5 font-medium text-fg outline-none focus-visible:underline">
                          <Avatar name={c.name} size="sm" />
                          <span className="min-w-0">
                            <span className="block max-w-[220px] truncate">{c.name}</span>
                            {(c.companyName || c.jobTitle) && <span className="block max-w-[220px] truncate text-[12px] font-normal text-muted">{[c.jobTitle, c.companyName].filter(Boolean).join(' · ')}</span>}
                          </span>
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 text-[13px] text-muted">
                        <ContactLine c={c} />
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge>{CHANNEL_LABELS[c.channel] ?? c.channel}</Badge>
                      </td>
                      <td className="hidden max-w-[180px] truncate px-3 py-2.5 text-[13px] text-muted xl:table-cell">{c.contentSourceId ? sourceName.get(c.contentSourceId) ?? 'Origem removida' : '—'}</td>
                      <td className="px-3 py-2.5">
                        <Tags tags={c.tags} />
                      </td>
                      <td className="hidden px-3 py-2.5 text-[13px] text-muted lg:table-cell">{memberName(c.ownerId)}</td>
                      <td className="tabular py-2.5 pr-5 pl-3 text-right text-[13px] whitespace-nowrap text-muted">{formatDateShort(c.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* lista (celular) */}
            <ul className="divide-y divide-line md:hidden">
              {items.map((c) => (
                <li key={c.id}>
                  <Link to={path(`contatos/${c.id}`)} className="flex items-center gap-3 px-4 py-3 active:bg-hover">
                    <Avatar name={c.name} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-fg">{c.name}</span>
                      <span className="block truncate text-[12px] text-muted">
                        {[CHANNEL_LABELS[c.channel], c.phone ? formatPhone(c.phone) : c.email || (c.instagram && `@${c.instagram}`)].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-faint" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
      {list.hasNextPage && items.length > 0 && (
        <div className="mt-4 flex justify-center">
          <Button onClick={() => void list.fetchNextPage()} loading={list.isFetchingNextPage}>
            Carregar mais
          </Button>
        </div>
      )}
      {!list.isPending && items.length > 0 && (
        <p className="mt-3 text-center text-[12px] text-muted" aria-live="polite">
          Mostrando {items.length} {items.length === 1 ? 'contato' : 'contatos'}
          {list.hasNextPage ? ' (há mais)' : ''}
        </p>
      )}
    </div>
  )
}

function ContactLine({ c }: { c: Contact }) {
  const parts = [c.phone && formatPhone(c.phone), c.email, c.instagram && `@${c.instagram}`].filter(Boolean) as string[]
  if (!parts.length) return <span className="text-faint">—</span>
  return (
    <span className="block max-w-[240px]">
      <span className="block truncate text-fg/90">{parts[0]}</span>
      {parts[1] && <span className="block truncate text-[12px]">{parts[1]}</span>}
    </span>
  )
}

function Tags({ tags }: { tags: string[] }) {
  if (!tags.length) return <span className="text-[13px] text-faint">—</span>
  return (
    <span className="flex max-w-[220px] flex-wrap gap-1">
      {tags.slice(0, 3).map((t) => (
        <Badge key={t}>{t}</Badge>
      ))}
      {tags.length > 3 && <Badge>+{tags.length - 3}</Badge>}
    </span>
  )
}

function ListSkeleton() {
  return (
    <div className="divide-y divide-line" aria-busy="true" aria-label="Carregando contatos">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-5 py-3">
          <Skeleton className="size-7 rounded-full" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="ml-auto hidden h-4 w-28 md:block" />
          <Skeleton className="hidden h-4 w-16 md:block" />
        </div>
      ))}
    </div>
  )
}
