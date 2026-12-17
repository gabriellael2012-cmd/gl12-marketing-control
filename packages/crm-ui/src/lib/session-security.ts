import { useEffect } from 'react'
import { storage } from './storage'

/* Encerramento por inatividade e avisos para a tela de entrada (sem dados pessoais: só horários e um código). */

const ACTIVITY_KEY = 'crm:lastActivity'
const NOTICE_KEY = 'crm:signOutNotice'
const VERIFY_SENT_KEY = (uid: string) => `crm:verifySentAt:${uid}`

export const DEFAULT_IDLE_TIMEOUT_MINUTES = 8 * 60
/** Espera mínima entre dois envios do e-mail de confirmação (o Firebase também limita). */
export const VERIFY_RESEND_COOLDOWN_SEC = 60

export type SignOutReason = 'idle' | 'revoked'
const NOTICES: Record<SignOutReason, string> = {
  idle: 'Sua sessão foi encerrada por falta de uso. Entre de novo para continuar.',
  revoked: 'Você saiu de todos os aparelhos. Entre de novo neste para continuar.',
}

function session(): Storage | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage
  } catch {
    return null
  }
}

/** Guarda o motivo da saída para a tela de entrada mostrar (só nesta aba). */
export function setSignOutNotice(reason: SignOutReason) {
  try {
    session()?.setItem(NOTICE_KEY, reason)
  } catch {
    /* sem aviso */
  }
}

/** Texto do aviso guardado (não apaga; use `clearSignOutNotice` depois de mostrar). */
export function peekSignOutNotice(): string | null {
  const r = session()?.getItem(NOTICE_KEY)
  return r === 'idle' || r === 'revoked' ? NOTICES[r] : null
}

export function clearSignOutNotice() {
  try {
    session()?.removeItem(NOTICE_KEY)
  } catch {
    /* nada */
  }
}

/** Marca "agora" como último uso. Chame logo depois de um login (o relógio de inatividade recomeça). */
export function markActivityNow(now = Date.now()) {
  storage.set(ACTIVITY_KEY, String(now))
}

export function clearActivity() {
  storage.remove(ACTIVITY_KEY)
}

/** Já passou do limite? (função pura, para teste) */
export function isIdleExpired(lastActivity: number | null, now: number, timeoutMinutes: number) {
  if (!timeoutMinutes || timeoutMinutes <= 0 || !lastActivity) return false
  return now - lastActivity > timeoutMinutes * 60_000
}

/**
 * Encerra a sessão depois de `timeoutMinutes` sem uso (clique, tecla, rolagem, toque). O último uso fica no
 * localStorage, então vale entre abas, e também ao reabrir o navegador no dia seguinte.
 */
export function useIdleSignOut(timeoutMinutes: number | undefined, onIdle: () => void) {
  useEffect(() => {
    const limit = timeoutMinutes ?? DEFAULT_IDLE_TIMEOUT_MINUTES
    if (!limit || limit <= 0) return
    let fired = false
    let lastWrite = 0
    const read = () => Number(storage.get(ACTIVITY_KEY)) || null
    const fire = () => {
      if (fired) return
      fired = true
      clearActivity()
      setSignOutNotice('idle')
      onIdle()
    }
    const check = () => {
      if (isIdleExpired(read(), Date.now(), limit)) fire()
    }
    const mark = () => {
      const now = Date.now()
      if (now - lastWrite < 10_000) return
      check() // voltou depois do limite (ex.: computador dormindo): sai antes de contar como uso
      if (fired) return
      lastWrite = now
      markActivityNow(now)
    }
    check()
    if (!fired && !read()) markActivityNow()
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const
    for (const ev of events) window.addEventListener(ev, mark, { passive: true })
    const onVisible = () => {
      if (document.visibilityState === 'visible') check()
    }
    document.addEventListener('visibilitychange', onVisible)
    const timer = window.setInterval(check, 30_000)
    return () => {
      for (const ev of events) window.removeEventListener(ev, mark)
      document.removeEventListener('visibilitychange', onVisible)
      window.clearInterval(timer)
    }
  }, [timeoutMinutes, onIdle])
}

/** Quando o e-mail de confirmação foi enviado por último (para o limite de reenvio). */
export function lastVerificationSentAt(uid: string): number | null {
  return Number(storage.get(VERIFY_SENT_KEY(uid))) || null
}

export function markVerificationSent(uid: string, now = Date.now()) {
  storage.set(VERIFY_SENT_KEY(uid), String(now))
}
