import { type KeyboardEvent, type ReactNode, type Ref, useEffect, useId, useRef, useState } from 'react'
import { cx } from '../lib/cx'

export type MenuItem =
  | { type?: 'item'; label: string; icon?: ReactNode; onSelect: () => void; danger?: boolean; disabled?: boolean; hint?: string }
  | { type: 'separator' }
  | { type: 'label'; label: string }

/** Menu suspenso acessível: setas navegam, Enter seleciona, Esc fecha e devolve o foco. */
export function Menu({
  trigger,
  items,
  align = 'end',
  label,
  className,
}: {
  trigger: (props: { ref: Ref<HTMLButtonElement>; onClick: () => void; onKeyDown: (e: KeyboardEvent) => void; 'aria-haspopup': 'menu'; 'aria-expanded': boolean; 'aria-controls': string }) => ReactNode
  items: MenuItem[]
  align?: 'start' | 'end'
  label: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  // abre para cima quando não cabe embaixo (ex.: menu da conta, no rodapé da barra lateral)
  const [up, setUp] = useState(false)
  const id = useId()
  const triggerEl = useRef<HTMLButtonElement | null>(null)
  const menuEl = useRef<HTMLDivElement>(null)
  const wrapEl = useRef<HTMLDivElement>(null)

  const focusItem = (dir: 'first' | 'last' | 1 | -1) => {
    const els = Array.from(menuEl.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])') ?? [])
    if (!els.length) return
    const cur = els.indexOf(document.activeElement as HTMLButtonElement)
    let next = 0
    if (dir === 'first') next = 0
    else if (dir === 'last') next = els.length - 1
    else next = (cur + dir + els.length) % els.length
    els[next]!.focus()
  }

  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => focusItem('first'), 0)
    const onDoc = (e: MouseEvent) => {
      if (!wrapEl.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => {
      window.clearTimeout(t)
      document.removeEventListener('mousedown', onDoc)
    }
  }, [open])

  const openMenu = () => {
    const r = triggerEl.current?.getBoundingClientRect()
    if (r) {
      const below = window.innerHeight - r.bottom
      setUp(below < 330 && r.top > below)
    }
    setOpen(true)
  }

  const close = (refocus = true) => {
    setOpen(false)
    if (refocus) triggerEl.current?.focus()
  }

  return (
    <div ref={wrapEl} className={cx('relative inline-flex', className)}>
      {trigger({
        ref: triggerEl,
        onClick: () => (open ? setOpen(false) : openMenu()),
        onKeyDown: (e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            openMenu()
          }
        },
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': id,
      })}
      {open && (
        <div
          ref={menuEl}
          id={id}
          role="menu"
          aria-label={label}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); focusItem(1) }
            else if (e.key === 'ArrowUp') { e.preventDefault(); focusItem(-1) }
            else if (e.key === 'Home') { e.preventDefault(); focusItem('first') }
            else if (e.key === 'End') { e.preventDefault(); focusItem('last') }
            else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() }
            else if (e.key === 'Tab') close(false)
          }}
          className={cx(
            'crm-anim-pop absolute z-40 max-h-80 min-w-48 overflow-y-auto rounded-xl border border-line bg-elevated p-1 shadow-pop',
            up ? 'bottom-full mb-1' : 'top-full mt-1',
            align === 'end' ? 'right-0' : 'left-0',
          )}
        >
          {items.map((it, i) => {
            if (it.type === 'separator') return <div key={i} role="separator" className="my-1 h-px bg-line" />
            if (it.type === 'label') return <div key={i} className="px-2 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">{it.label}</div>
            return (
              <button
                key={i}
                type="button"
                role="menuitem"
                disabled={it.disabled}
                onClick={() => {
                  close()
                  it.onSelect()
                }}
                className={cx(
                  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] outline-none hover:bg-hover focus-visible:bg-hover focus-visible:outline-none disabled:opacity-40',
                  it.danger ? 'text-danger' : 'text-fg',
                )}
              >
                {it.icon && <span className="flex size-4 items-center justify-center text-muted [&>svg]:size-4">{it.icon}</span>}
                <span className="flex-1 truncate">{it.label}</span>
                {it.hint && <span className="text-[11px] text-muted">{it.hint}</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
