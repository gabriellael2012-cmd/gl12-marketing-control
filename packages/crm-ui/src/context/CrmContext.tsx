import type { CompanySummary, Edition, Role, SessionResponse } from '@gl12/crm-contract'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CrmApiError, createCrmClient, type CrmClient } from '../api/client'
import type { CrmBranding } from '../components/CompanyMark'
import { ToastProvider } from '../components/Toast'
import { storage } from '../lib/storage'
import { type ThemePreference, useColorScheme } from '../lib/theme'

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
  /** Para testes: fetch e QueryClient próprios. */
  fetch?: typeof fetch
  queryClient?: QueryClient
}

type ConfigValue = CrmEditionConfig & {
  client: CrmClient
  path: (p?: string) => string
  companyIdRef: { current: string | null }
  theme: { pref: ThemePreference; setPref: (p: ThemePreference) => void; dark: boolean }
}

const ConfigContext = createContext<ConfigValue | null>(null)

export const lastCompanyKey = (edition: Edition, uid: string) => `crm:lastCompany:${edition}:${uid}`

function defaultQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: true,
        retry: (count, err) => {
          if (err instanceof CrmApiError && err.status >= 400 && err.status < 500) return false
          return count < 2
        },
      },
      mutations: { retry: false },
    },
  })
}

export function CrmProvider({ config, children }: { config: CrmEditionConfig; children: ReactNode }) {
  const companyIdRef = useRef<string | null>(null)
  const theme = useColorScheme()
  const [queryClient] = useState(() => config.queryClient ?? defaultQueryClient())
  const configRef = useRef(config)
  configRef.current = config

  const [client] = useState(() =>
    createCrmClient({
      baseUrl: config.apiBaseUrl,
      getToken: (force) => configRef.current.getToken(force),
      getCompanyId: () => companyIdRef.current,
      fetch: config.fetch,
    }),
  )

  const value = useMemo<ConfigValue>(() => {
    const base = config.basePath.replace(/\/+$/, '')
    return {
      ...config,
      client,
      companyIdRef,
      theme,
      path: (p = '') => {
        const clean = p.replace(/^\/+/, '')
        return clean ? `${base}/${clean}` : base || '/'
      },
    }
  }, [config, client, theme])

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigContext.Provider value={value}>
        <ToastProvider>{children}</ToastProvider>
      </ConfigContext.Provider>
    </QueryClientProvider>
  )
}

export function useCrmConfig(): ConfigValue {
  const v = useContext(ConfigContext)
  if (!v) throw new Error('useCrmConfig precisa estar dentro de <CrmProvider>.')
  return v
}

/* ---------------- sessão + empresa selecionada ---------------- */

export type CompanyView = CompanySummary & { branding: CrmBranding }

type SessionValue = {
  session: SessionResponse
  company: CompanyView | null
  companies: CompanyView[]
  role: Role | null
  selectCompany: (id: string | null) => void
}

const SessionContext = createContext<SessionValue | null>(null)

export function SessionProvider({ session, children }: { session: SessionResponse; children: ReactNode }) {
  const cfg = useCrmConfig()
  const key = lastCompanyKey(cfg.edition, cfg.user.uid)
  const companies = useMemo<CompanyView[]>(
    () => session.companies.map((c) => ({ ...c, branding: cfg.brandingFor ? cfg.brandingFor(c) : c.branding })),
    [session.companies, cfg],
  )
  const [selected, setSelected] = useState<string | null>(() => {
    const last = storage.get(key)
    if (last && session.companies.some((c) => c.id === last)) return last
    if (session.companies.length === 1) return session.companies[0]!.id
    return null
  })

  const company = companies.find((c) => c.id === selected) ?? null
  // atualiza o header X-Company-Id já no render (antes das consultas desta empresa)
  cfg.companyIdRef.current = company?.id ?? null

  const selectCompany = useCallback(
    (id: string | null) => {
      if (id) storage.set(key, id)
      else storage.remove(key)
      cfg.companyIdRef.current = id
      setSelected(id)
    },
    [key, cfg.companyIdRef],
  )

  const value = useMemo<SessionValue>(
    () => ({ session, company, companies, role: company?.role ?? null, selectCompany }),
    [session, company, companies, selectCompany],
  )
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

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
