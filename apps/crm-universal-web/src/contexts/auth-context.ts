import type { User } from 'firebase/auth'
import { createContext, useContext } from 'react'

export type AuthContextValue = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  /** Criar conta com nome, e-mail e senha (para aceitar convite) e enviar o e-mail de confirmação. */
  signup: (email: string, password: string, displayName: string) => Promise<void>
  /** "Esqueci minha senha": o Firebase envia o link (se a conta existir; a tela responde sempre igual). */
  resetPassword: (email: string) => Promise<void>
  /** Reenviar o e-mail de confirmação. */
  sendVerification: () => Promise<void>
  /** Recarrega o usuário e renova o token; true se o e-mail já está confirmado. */
  refreshVerification: () => Promise<boolean>
  /** Confirma a senha de novo (login recente para ações sensíveis) e renova o token. */
  reauthenticate: (password: string) => Promise<void>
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
