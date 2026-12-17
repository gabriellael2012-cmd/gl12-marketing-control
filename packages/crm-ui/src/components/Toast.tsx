import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { cx } from './ui'

type ToastTone = 'success' | 'error' | 'info'
type ToastItem = { id: number; tone: ToastTone; message: string; action?: { label: string; onClick: () => void } }
type ToastApi = {
  success: (message: string, action?: ToastItem['action']) => void
  error: (message: string, action?: ToastItem['action']) => void
  info: (message: string, action?: ToastItem['action']) => void
}

const ToastContext = createContext<ToastApi | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const seq = useRef(0)
  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), [])
  const push = useCallback(
    (tone: ToastTone, message: string, action?: ToastItem['action']) => {
      const id = ++seq.current
      setItems((all) => [...all.slice(-3), { id, tone, message, action }])
      window.setTimeout(() => dismiss(id), tone === 'error' ? 7000 : 4000)
    },
    [dismiss],
  )
  const api = useMemo<ToastApi>(
    () => ({ success: (m, a) => push('success', m, a), error: (m, a) => push('error', m, a), info: (m, a) => push('info', m, a) }),
    [push],
  )
  return (
    <ToastContext.Provider value={api}>
      {children}
      <div aria-live="polite" aria-relevant="additions" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:px-6">
        {items.map((t) => {
          const Icon = t.tone === 'success' ? CheckCircle2 : t.tone === 'error' ? XCircle : Info
          return (
            <div
              key={t.id}
              role={t.tone === 'error' ? 'alert' : 'status'}
              className="crm-anim-toast pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-xl border border-line bg-elevated px-3.5 py-3 text-sm text-fg shadow-pop"
            >
              <Icon className={cx('mt-0.5 size-4 shrink-0', t.tone === 'success' ? 'text-success' : t.tone === 'error' ? 'text-danger' : 'text-info')} aria-hidden />
              <p className="min-w-0 flex-1 leading-snug">{t.message}</p>
              {t.action && (
                <button
                  type="button"
                  className="shrink-0 text-[13px] font-medium text-accent-text hover:underline"
                  onClick={() => {
                    t.action!.onClick()
                    dismiss(t.id)
                  }}
                >
                  {t.action.label}
                </button>
              )}
              <button type="button" aria-label="Fechar aviso" className="-mr-1 shrink-0 rounded p-0.5 text-muted hover:text-fg" onClick={() => dismiss(t.id)}>
                <X className="size-3.5" aria-hidden />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastApi {
  const v = useContext(ToastContext)
  if (!v) throw new Error('useToast precisa estar dentro de <ToastProvider>.')
  return v
}
