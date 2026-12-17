import { createContext, useContext } from 'react'

export type ToastTone = 'success' | 'error' | 'info'
export type ToastItem = { id: number; tone: ToastTone; message: string; action?: { label: string; onClick: () => void } }
export type ToastApi = {
  success: (message: string, action?: ToastItem['action']) => void
  error: (message: string, action?: ToastItem['action']) => void
  info: (message: string, action?: ToastItem['action']) => void
}

export const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const v = useContext(ToastContext)
  if (!v) throw new Error('useToast precisa estar dentro de <ToastProvider>.')
  return v
}
