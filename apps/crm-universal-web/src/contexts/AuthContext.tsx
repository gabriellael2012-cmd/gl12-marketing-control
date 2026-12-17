import { markActivityNow, markVerificationSent } from '@gl12/crm-ui'
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import { auth, isFirebaseConfigured } from '../lib/firebase'
import { AuthContext } from './auth-context'

function requireAuth() {
  if (!auth) throw new Error('Firebase não está configurado.')
  return auth
}

function requireUser() {
  const u = requireAuth().currentUser
  if (!u) throw Object.assign(new Error('Sem usuário logado.'), { code: 'auth/requires-recent-login' })
  return u
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(isFirebaseConfigured)

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(requireAuth(), email, password)
    markActivityNow() // o relógio de inatividade recomeça a cada login
  }, [])

  const signup = useCallback(async (email: string, password: string, displayName: string) => {
    const cred = await createUserWithEmailAndPassword(requireAuth(), email, password)
    markActivityNow()
    // "Seu nome" vira o displayName no Auth (a tela de aceitar convite também o grava na equipe).
    try {
      await updateProfile(cred.user, { displayName })
    } catch {
      /* não impede a conta; o nome é pedido de novo ao aceitar o convite */
    }
    // E-mail de confirmação (no emulador nada é enviado: o link fica na API do emulador).
    try {
      await sendEmailVerification(cred.user)
      markVerificationSent(cred.user.uid)
    } catch {
      /* a conta já existe; a tela "Confirme o seu e-mail" oferece reenviar */
    }
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(requireAuth(), email)
  }, [])

  const sendVerification = useCallback(async () => {
    await sendEmailVerification(requireUser())
  }, [])

  const refreshVerification = useCallback(async () => {
    const u = requireUser()
    await reload(u)
    await u.getIdToken(true) // o servidor lê email_verified do token: precisa de um token novo
    return u.emailVerified
  }, [])

  const reauthenticate = useCallback(async (password: string) => {
    const u = requireUser()
    if (!u.email) throw Object.assign(new Error('Conta sem e-mail.'), { code: 'auth/invalid-credential' })
    await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, password))
    await u.getIdToken(true) // token novo com auth_time atual
    markActivityNow()
  }, [])

  const logout = useCallback(async () => {
    if (auth) await signOut(auth)
  }, [])

  const getIdToken = useCallback(async (forceRefresh = false) => {
    const current = auth?.currentUser
    return current ? current.getIdToken(forceRefresh) : null
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, signup, resetPassword, sendVerification, refreshVerification, reauthenticate, logout, getIdToken }),
    [user, loading, login, signup, resetPassword, sendVerification, refreshVerification, reauthenticate, logout, getIdToken],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
