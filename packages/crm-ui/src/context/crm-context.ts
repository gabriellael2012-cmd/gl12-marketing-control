import type { CompanySummary, Edition, Role, SessionResponse } from '@gl12/crm-contract'
import type { QueryClient } from '@tanstack/react-query'
import { createContext, useContext } from 'react'
import type { CrmClient } from '../api/client'
import type { CrmBranding } from '../components/CompanyMark'
import type { ThemePreference } from '../lib/theme'

/* Contextos, tipos e hooks do CRM. Os componentes provedores ficam em CrmContext.tsx (só componentes lá). */

export type CrmUser = { uid: string; email: string | null; displayName: string | null }

/** O que cada edição (Privado / Universal) entrega para o CRM. */
export type CrmEditionConfig = {
  /** Edição esperada (a resposta de /session confirma). */
  edition: Edition
  /** Prefixo das rotas do CRM no app: "/crm" (privado) ou "" (universal). */
  basePath: string
  /** URL base da API do CRM (VITE_CRM_API_URL), ex.: "/api/crm". */
  apiBaseUrl: string
  /** ID token do Firebase Auth do usuário logado. */
  getToken: (forceRefresh?: boolean) => Promise<string | null>
  user: CrmUser
  signOut: () => void | Promise<void>
  /** Nome do produto no topo da barra lateral (ex.: "GL12 CRM"). */
  productName: string
  /**
   * Marca de cada empresa. Privado: cores e logos fixas no código; universal: a que vem de /session.
   * Pode incluir `logoCrop` para recortar a logo no quadrado (só CSS).
   */
  brandingFor?: (company: CompanySummary) => CrmBranding
  /** Link completo de convite a partir do código (para copiar). */
  inviteUrl: (code: string) => string
  /** Marca da empresa é editável nas configurações (universal). */
  brandingEditable: boolean
  /**
   * Confirma a senha de novo (Firebase: reauthenticateWithCredential) e renova o token. Usado quando o servidor
   * pede login recente para uma ação sensível (403 code 'reauth_required'). Sem isso, o erro só é mostrado.
   */
  reauthenticate?: (password: string) => Promise<void>
  /**
   * Verificação de e-mail (403 code 'email_not_verified'): `send` reenvia o link (Firebase: sendEmailVerification);
   * `refresh` recarrega o usuário e renova o token; devolve true se o e-mail já está confirmado.
   */
  emailVerification?: { send: () => Promise<void>; refresh: () => Promise<boolean> }
  /** Encerrar a sessão depois de N minutos sem uso (padrão 480 = 8 h; 0 desliga). Vale entre abas. */
  idleTimeoutMinutes?: number
  /** App Check (opcional): token para o cabeçalho X-Firebase-AppCheck; null = não envia. */
  getAppCheckToken?: () => Promise<string | null>
  /** Para testes: fetch e QueryClient próprios. */
  fetch?: typeof fetch
  queryClient?: QueryClient
}

export type ConfigValue = CrmEditionConfig & {
  client: CrmClient
  path: (p?: string) => string
  /** empresa selecionada (header X-Company-Id), lida pelo cliente só na hora da requisição */
  companyId: { get: () => string | null; set: (id: string | null) => void }
  theme: { pref: ThemePreference; setPref: (p: ThemePreference) => void; dark: boolean }
}

export const ConfigContext = createContext<ConfigValue | null>(null)

export const lastCompanyKey = (edition: Edition, uid: string) => `crm:lastCompany:${edition}:${uid}`

export function useCrmConfig(): ConfigValue {
  const v = useContext(ConfigContext)
  if (!v) throw new Error('useCrmConfig precisa estar dentro de <CrmProvider>.')
  return v
}

/* ---------------- sessão + empresa selecionada ---------------- */

export type CompanyView = CompanySummary & { branding: CrmBranding }

export type SessionValue = {
  session: SessionResponse
  company: CompanyView | null
  companies: CompanyView[]
  role: Role | null
  selectCompany: (id: string | null) => void
}

export const SessionContext = createContext<SessionValue | null>(null)

export function useSession(): SessionValue {
  const v = useContext(SessionContext)
  if (!v) throw new Error('useSession precisa estar dentro de <SessionProvider>.')
  return v
}

/** Empresa obrigatoriamente selecionada (telas dentro do layout). */
export function useCompany() {
  const s = useSession()
  if (!s.company || !s.role) throw new Error('Nenhuma empresa selecionada.')
  return { ...s, company: s.company, role: s.role }
}
