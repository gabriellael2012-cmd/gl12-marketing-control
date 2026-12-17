import { CornerDownLeft, Loader2, Search, UserPlus, Users } from 'lucide-react'
import { type ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useContactsInfinite } from '../api/hooks'
import { hasOpenLayer } from '../components/layers'
import { Kbd } from '../components/ui'
import { cx } from '../lib/cx'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { formatPhone } from '../lib/format'
import { useDebounced } from '../lib/useDebounced'
import { visibleNav } from './nav'

type Item = { id: string; label: string; sub?: string; icon: ReactNode; run: () => void; group: string }

/** Busca global (Ctrl/⌘+K): contatos por nome, telefone, e-mail ou @, e atalhos de navegação. */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return createPortal(<PaletteBody onClose={onClose} />, document.body)
}

function PaletteBody({ onClose }: { onClose: () => void }) {
  const { path } = useCrmConfig()
  const { role } = useCompany()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const debounced = useDebounced(q.trim(), 150)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const contacts = useContactsInfinite({ q: debounced || undefined, limit: 8 }, { enabled: Boolean(debounced) })
  const prevFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    prevFocus.current = document.activeElement as HTMLElement | null
    inputRef.current?.focus()
    return () => prevFocus.current?.focus?.()
  }, [])

  const go = (to: string) => {
    onClose()
    navigate(to)
  }

  const items = useMemo<Item[]>(() => {
    const out: Item[] = []
    const contactItems = debounced ? (contacts.data?.pages[0]?.items ?? []).slice(0, 8) : []
    for (const c of contactItems) {
      out.push({
        id: `c-${c.id}`,
        group: 'Contatos',
        label: c.name,
        sub: [c.companyName, c.phone ? formatPhone(c.phone) : c.email || (c.instagram ? `@${c.instagram}` : '')].filter(Boolean).join(' · '),
        icon: <Users className="size-4" aria-hidden />,
        run: () => go(path(`contatos/${c.id}`)),
      })
    }
    const term = q.trim().toLowerCase()
    const actions: Item[] = [
      { id: 'new', group: 'Ações', label: 'Novo contato', sub: 'N', icon: <UserPlus className="size-4" aria-hidden />, run: () => go(path('contatos/novo')) },
      ...visibleNav(role).map((n) => ({ id: `nav-${n.to}`, group: 'Ir para', label: n.label, icon: <n.icon className="size-4" aria-hidden />, run: () => go(path(n.to)) })),
    ]
    out.push(...actions.filter((a) => !term || a.label.toLowerCase().includes(term)))
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contacts.data, debounced, q, role])

  useEffect(() => setActive(0), [debounced])
  const safeActive = Math.min(active, Math.max(0, items.length - 1))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !hasOpenLayer()) {
        e.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  let lastGroup = ''
  const searching = Boolean(debounced) && contacts.isFetching
  const noContacts = Boolean(debounced) && !contacts.isFetching && !contacts.isError && !(contacts.data?.pages[0]?.items.length)

  return (
    <div className="fixed inset-0 z-[55] flex items-start justify-center p-3 pt-[12vh]">
      <div className="crm-anim-fade absolute inset-0 bg-overlay" aria-hidden onMouseDown={onClose} />
      <div role="dialog" aria-modal="true" aria-label="Busca global" className="crm-anim-pop relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-elevated shadow-pop">
        <div className="flex items-center gap-2.5 border-b border-line px-4">
          {searching ? <Loader2 className="size-4 shrink-0 animate-spin text-muted" aria-hidden /> : <Search className="size-4 shrink-0 text-muted" aria-hidden />}
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)) }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
              else if (e.key === 'Enter') { e.preventDefault(); items[safeActive]?.run() }
              else if (e.key === 'Tab') e.preventDefault()
            }}
            placeholder="Buscar por nome, telefone, e-mail ou @instagram…"
            className="h-12 w-full bg-transparent text-[15px] text-fg outline-none placeholder:text-faint focus-visible:outline-none"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={items[safeActive] ? `${listId}-${items[safeActive]!.id}` : undefined}
            aria-autocomplete="list"
            aria-label="Buscar"
          />
          <Kbd>Esc</Kbd>
        </div>
        <ul id={listId} role="listbox" aria-label="Resultados" className="scrollbar-thin max-h-[min(420px,60vh)] overflow-y-auto p-1.5">
          {noContacts && <li className="px-3 py-3 text-[13px] text-muted">Nenhum contato encontrado para “{debounced}”. A busca por nome procura pelo início do nome.</li>}
          {contacts.isError && debounced && <li className="px-3 py-3 text-[13px] text-danger">Não foi possível buscar agora. Tente de novo.</li>}
          {items.map((it, i) => {
            const header = it.group !== lastGroup ? it.group : null
            lastGroup = it.group
            return (
              <li key={it.id} role="presentation">
                {header && <div className="px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase" role="presentation">{header}</div>}
                <div
                  id={`${listId}-${it.id}`}
                  role="option"
                  aria-selected={i === safeActive}
                  onMouseMove={() => setActive(i)}
                  onClick={it.run}
                  className={cx('flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm', i === safeActive ? 'bg-hover text-fg' : 'text-fg')}
                >
                  <span className="text-muted">{it.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{it.label}</span>
                    {it.sub && it.group === 'Contatos' && <span className="block truncate text-[12px] text-muted">{it.sub}</span>}
                  </span>
                  {it.sub && it.group !== 'Contatos' && <Kbd>{it.sub}</Kbd>}
                  {i === safeActive && <CornerDownLeft className="size-3.5 text-muted" aria-hidden />}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
