import { X } from 'lucide-react'
import { type ReactNode, type RefObject, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button, IconButton, Input, cx } from './ui'

const FOCUSABLE = 'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),[tabindex]:not([tabindex="-1"])'

/** Pilha de camadas abertas: Esc fecha só a de cima; atalhos globais checam se há camada aberta. */
const layerStack: string[] = []
export const hasOpenLayer = () => layerStack.length > 0

/** Foco preso dentro do painel, Esc fecha, devolve o foco ao fechar. */
function useModalBehavior(open: boolean, onClose: () => void, panelRef: RefObject<HTMLElement | null>, initialFocusRef?: RefObject<HTMLElement | null>) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const id = useId()
  useEffect(() => {
    if (!open) return
    layerStack.push(id)
    const previouslyFocused = document.activeElement as HTMLElement | null
    const panel = panelRef.current
    const focusFirst = () => {
      const target = initialFocusRef?.current ?? panel?.querySelector<HTMLElement>('[data-autofocus]') ?? panel?.querySelector<HTMLElement>(FOCUSABLE) ?? panel
      target?.focus()
    }
    const t = window.setTimeout(focusFirst, 0)
    const onKey = (e: KeyboardEvent) => {
      if (layerStack[layerStack.length - 1] !== id) return
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeRef.current()
      } else if (e.key === 'Tab' && panel) {
        const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null || el === document.activeElement)
        if (!items.length) return
        const first = items[0]!
        const last = items[items.length - 1]!
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey, true)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(t)
      document.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = prevOverflow
      const i = layerStack.lastIndexOf(id)
      if (i >= 0) layerStack.splice(i, 1)
      previouslyFocused?.focus?.()
    }
  }, [open, id, panelRef, initialFocusRef])
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  initialFocusRef,
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  initialFocusRef?: RefObject<HTMLElement | null>
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descId = useId()
  useModalBehavior(open, onClose, panelRef, initialFocusRef)
  if (!open) return null
  const width = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' }[size]
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="crm-anim-fade absolute inset-0 bg-overlay" aria-hidden onMouseDown={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cx(
          'crm-anim-pop relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-line bg-elevated shadow-pop outline-none sm:rounded-2xl',
          width,
        )}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3">
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-semibold text-fg">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1 text-[13px] leading-relaxed text-muted">
                {description}
              </p>
            )}
          </div>
          <IconButton label="Fechar" size="sm" onClick={onClose} className="-mt-1 -mr-1">
            <X className="size-4" aria-hidden />
          </IconButton>
        </div>
        {children && <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>}
        {footer && <div className="flex flex-col-reverse gap-2 border-t border-line bg-sunken/60 px-5 py-3 sm:flex-row sm:justify-end">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/** Painel lateral (detalhe de negócio etc.). No celular ocupa a tela toda. */
export function Sheet({ open, onClose, title, children, footer, side = 'right', label }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; side?: 'right' | 'left'; label?: string }) {
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useModalBehavior(open, onClose, panelRef)
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50">
      <div className="crm-anim-fade absolute inset-0 bg-overlay" aria-hidden onMouseDown={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={label ? undefined : titleId}
        aria-label={label}
        tabIndex={-1}
        className={cx(
          'absolute top-0 bottom-0 flex w-full flex-col border-line bg-elevated shadow-pop outline-none sm:w-[440px]',
          side === 'right' ? 'crm-anim-right right-0 sm:border-l' : 'crm-anim-left left-0 sm:border-r',
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
          <div id={titleId} className="min-w-0 truncate text-sm font-semibold text-fg">
            {title}
          </div>
          <IconButton label="Fechar" size="sm" onClick={onClose}>
            <X className="size-4" aria-hidden />
          </IconButton>
        </div>
        <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line px-4 py-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/**
 * Confirmação antes de ações destrutivas. Com `confirmText`, a pessoa precisa digitar
 * exatamente esse texto (confirmação forte, ex.: nome do contato antes de apagar).
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirmar',
  destructive = true,
  confirmText,
  loading,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: ReactNode
  confirmLabel?: string
  destructive?: boolean
  confirmText?: string
  loading?: boolean
}) {
  const [typed, setTyped] = useState('')
  const inputId = useId()
  useEffect(() => {
    if (!open) setTyped('')
  }, [open])
  const ok = !confirmText || typed.trim() === confirmText.trim()
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button variant={destructive ? 'danger' : 'primary'} onClick={onConfirm} disabled={!ok} loading={loading} data-autofocus={!confirmText || undefined}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-sm leading-relaxed text-muted">{description}</div>
      {confirmText && (
        <div className="mt-4 flex flex-col gap-1.5">
          <label htmlFor={inputId} className="text-[13px] text-fg">
            Para confirmar, digite <strong className="font-semibold">{confirmText}</strong>
          </label>
          <Input id={inputId} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" data-autofocus />
        </div>
      )}
    </Dialog>
  )
}
