import type { User } from 'firebase/auth'
import { createContext, useContext } from 'react'

export type AuthContextValue = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  /** Criar conta com e-mail e senha (para aceitar convite). */
  signup: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  /** ID token do Firebase para o header Authorization da API. */
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth precisa ser usado dentro de um AuthProvider.')
  return ctx
}
