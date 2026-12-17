import { Search } from 'lucide-react'
import { useId, useState } from 'react'
import { useContactsInfinite } from '../api/hooks'
import { formatPhone } from '../lib/format'
import { useDebounced } from '../lib/useDebounced'
import { Avatar, Button, Input } from './ui'
import { cx } from '../lib/cx'

export type PickedContact = { id: string; name: string }

/** Escolher um contato existente pela busca (usado em "novo negócio" e "nova tarefa"). */
export function ContactPicker({ value, onChange, invalid, describedBy, id }: { value: PickedContact | null; onChange: (c: PickedContact | null) => void; invalid?: boolean; describedBy?: string; id?: string }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const debounced = useDebounced(q.trim(), 150)
  const list = useContactsInfinite({ q: debounced || undefined, limit: 6 }, { enabled: !value })
  const listId = useId()
  const items = list.data?.pages[0]?.items ?? []

  if (value) {
    return (
      <div className="flex items-center gap-2.5 rounded-lg border border-line-strong bg-surface px-2.5 py-1.5">
        <Avatar name={value.name} size="sm" />
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg">{value.name}</span>
        <Button size="sm" variant="ghost" onClick={() => onChange(null)}>
          Trocar
        </Button>
      </div>
    )
  }
  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <Input
          id={id}
          value={q}
          invalid={invalid}
          aria-describedby={describedBy}
          onChange={(e) => {
            setQ(e.target.value)
            setActive(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)) }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
            else if (e.key === 'Enter' && items[active]) { e.preventDefault(); onChange({ id: items[active]!.id, name: items[active]!.name }) }
          }}
          placeholder="Buscar contato pelo nome, telefone ou e-mail"
          className="pl-9"
          role="combobox"
          aria-expanded={items.length > 0}
          aria-controls={listId}
          aria-activedescendant={items[active] ? `${listId}-${items[active]!.id}` : undefined}
          autoComplete="off"
        />
      </div>
      <ul id={listId} role="listbox" aria-label="Contatos encontrados" className="mt-1.5 max-h-56 overflow-y-auto rounded-lg border border-line empty:hidden">
        {list.isPending && !list.data ? <li className="px-3 py-2 text-[13px] text-muted">Carregando…</li> : null}
        {items.map((c, i) => (
          <li
            key={c.id}
            id={`${listId}-${c.id}`}
            role="option"
            aria-selected={i === active}
            onMouseMove={() => setActive(i)}
            onClick={() => onChange({ id: c.id, name: c.name })}
            className={cx('flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm', i === active && 'bg-hover')}
          >
            <Avatar name={c.name} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-fg">{c.name}</span>
              <span className="block truncate text-[12px] text-muted">{c.phone ? formatPhone(c.phone) : c.email || c.companyName || ''}</span>
            </span>
          </li>
        ))}
        {list.data && !items.length && <li className="px-3 py-2 text-[13px] text-muted">{debounced ? 'Nenhum contato encontrado.' : 'Nenhum contato cadastrado ainda.'}</li>}
      </ul>
    </div>
  )
}
