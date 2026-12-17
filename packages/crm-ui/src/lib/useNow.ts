import { useEffect, useState } from 'react'

/** Hora atual (ms) que se atualiza sozinha a cada `intervalMs` — para telas que dependem do relógio (ex.: "Hoje"). */
export function useNow(intervalMs = 60_000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(t)
  }, [intervalMs])
  return now
}
