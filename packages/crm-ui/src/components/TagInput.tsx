import { X } from 'lucide-react'
import { type KeyboardEvent, useId, useState } from 'react'
import { normalizeText } from '../lib/format'
import { cx } from '../lib/cx'

/** Etiquetas: Enter ou vírgula adiciona; Backspace no campo vazio remove a última. */
export function TagInput({
  value,
  onChange,
  suggestions = [],
  id,
  invalid,
  describedBy,
  max = 20,
}: {
  value: string[]
  onChange: (tags: string[]) => void
  suggestions?: string[]
  id?: string
  invalid?: boolean
  describedBy?: string
  max?: number
}) {
  const [draft, setDraft] = useState('')
  const listId = useId()
  const add = (raw: string) => {
    const t = normalizeText(raw).slice(0, 30)
    if (!t || value.includes(t) || value.length >= max) return
    onChange([...value, t])
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      if (!draft.trim()) return
      e.preventDefault()
      add(draft)
      setDraft('')
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1))
    }
  }
  const available = suggestions.filter((s) => !value.includes(s))
  return (
    <div
      className={cx(
        'flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border bg-surface px-2 py-1.5 focus-within:border-accent-text focus-within:ring-3 focus-within:ring-accent-soft',
        invalid ? 'border-danger' : 'border-line-strong',
      )}
    >
      {value.map((t) => (
        <span key={t} className="inline-flex h-6 items-center gap-1 rounded-md bg-sunken pr-1 pl-2 text-[12px] font-medium text-fg ring-1 ring-line">
          {t}
          <button type="button" aria-label={`Remover etiqueta ${t}`} onClick={() => onChange(value.filter((x) => x !== t))} className="rounded p-0.5 text-muted hover:bg-hover hover:text-fg">
            <X className="size-3" aria-hidden />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        list={available.length ? listId : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(e) => {
          const v = e.target.value
          // escolher da lista (datalist) adiciona direto
          if (available.includes(v)) {
            add(v)
            setDraft('')
          } else setDraft(v)
        }}
        onKeyDown={onKeyDown}
        onBlur={() => {
          if (draft.trim()) {
            add(draft)
            setDraft('')
          }
        }}
        placeholder={value.length ? '' : 'Digite e tecle Enter'}
        className="crm-no-picker h-6 min-w-24 flex-1 bg-transparent px-1 text-sm text-fg outline-none placeholder:text-faint focus-visible:outline-none"
      />
      {available.length > 0 && (
        <datalist id={listId}>
          {available.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      )}
    </div>
  )
}
