import {
  type User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import { auth, isFirebaseConfigured } from '../lib/firebase'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(isFirebaseConfigured)

  useEffect(() => {
    if (!auth) return
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    if (!auth) throw new Error('Firebase não está configurado.')
    await signInWithEmailAndPassword(auth, email, password)
  }, [])

  const logout = useCallback(async () => {
    if (!auth) return
    await signOut(auth)
  }, [])

  const getIdToken = useCallback(async (forceRefresh = false) => {
    const current = auth?.currentUser
    return current ? current.getIdToken(forceRefresh) : null
  }, [])

  const value = useMemo(() => ({ user, loading, login, logout, getIdToken }), [user, loading, login, logout, getIdToken])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
