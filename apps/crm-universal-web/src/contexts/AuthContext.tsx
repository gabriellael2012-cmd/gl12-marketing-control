import { type User, createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import { auth, isFirebaseConfigured } from '../lib/firebase'
import { AuthContext } from './auth-context'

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
    if (!auth) throw new Error('Firebase não está configurado.')
    await signInWithEmailAndPassword(auth, email, password)
  }, [])

  /** Criar conta (para quem recebeu convite). Não envia e-mail nenhum. */
  const signup = useCallback(async (email: string, password: string) => {
    if (!auth) throw new Error('Firebase não está configurado.')
    await createUserWithEmailAndPassword(auth, email, password)
  }, [])

  const logout = useCallback(async () => {
    if (auth) await signOut(auth)
  }, [])

  const getIdToken = useCallback(async (forceRefresh = false) => {
    const current = auth?.currentUser
    return current ? current.getIdToken(forceRefresh) : null
  }, [])

  const value = useMemo(() => ({ user, loading, login, signup, logout, getIdToken }), [user, loading, login, signup, logout, getIdToken])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
