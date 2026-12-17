import type { SessionResponse } from '@gl12/crm-contract'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { type ReactNode, useCallback, useLayoutEffect, useMemo, useState } from 'react'
import { CrmApiError, createCrmClient } from '../api/client'
import { ReauthDialog } from '../components/ReauthDialog'
import { ToastProvider } from '../components/Toast'
import { clearActivity, useIdleSignOut } from '../lib/session-security'
import { storage } from '../lib/storage'
import { useColorScheme } from '../lib/theme'
import { type CompanyView, ConfigContext, type ConfigValue, type CrmEditionConfig, lastCompanyKey, SessionContext, type SessionValue, useCrmConfig } from './crm-context'

/* Provedores do CRM (só componentes neste arquivo; contextos, tipos e hooks em ./crm-context). */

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

/**
 * Valor mutável fora do React (não é estado: mudar não renderiza nada). O cliente da API lê a configuração e a
 * empresa atuais SÓ quando faz uma requisição; os provedores atualizam em layout effects.
 */
type Latest<T> = { get: () => T; set: (v: T) => void }
function latest<T>(initial: T): Latest<T> {
  let v = initial
  return { get: () => v, set: (next) => { v = next } }
}

export function CrmProvider({ config, children }: { config: CrmEditionConfig; children: ReactNode }) {
  const [companyId] = useState(() => latest<string | null>(null))
  const theme = useColorScheme()
  const [queryClient] = useState(() => config.queryClient ?? defaultQueryClient())
  const [latestConfig] = useState(() => latest(config))
  useLayoutEffect(() => {
    latestConfig.set(config)
  }, [latestConfig, config])

  // Pedido de senha (login recente): um só diálogo por vez; pedidos simultâneos esperam a mesma resposta.
  const [reauthResolve, setReauthResolve] = useState<((ok: boolean) => void) | null>(null)
  const [reauth] = useState(() => ({ pending: null as Promise<boolean> | null, open: latest<((r: (ok: boolean) => void) => void) | null>(null) }))
  useLayoutEffect(() => {
    reauth.open.set((r) => setReauthResolve(() => r))
  }, [reauth])

  const [client] = useState(() =>
    createCrmClient({
      baseUrl: config.apiBaseUrl,
      getToken: (force) => latestConfig.get().getToken(force),
      getCompanyId: () => companyId.get(),
      fetch: config.fetch,
      onReauthRequired: () => {
        const open = reauth.open.get()
        if (!open || !latestConfig.get().reauthenticate) return Promise.resolve(false)
        reauth.pending ??= new Promise<boolean>((resolve) => open(resolve)).finally(() => {
          reauth.pending = null
        })
        return reauth.pending
      },
      getExtraHeaders: async (): Promise<Record<string, string>> => {
        const t = await latestConfig.get().getAppCheckToken?.()
        return t ? { 'X-Firebase-AppCheck': t } : {}
      },
    }),
  )

  const editionSignOut = config.signOut
  const signOut = useCallback(async () => {
    clearActivity()
    await editionSignOut()
  }, [editionSignOut])
  useIdleSignOut(config.idleTimeoutMinutes, signOut)

  const value = useMemo<ConfigValue>(() => {
    const base = config.basePath.replace(/\/+$/, '')
    return {
      ...config,
      signOut,
      client,
      companyId,
      theme,
      path: (p = '') => {
        const clean = p.replace(/^\/+/, '')
        return clean ? `${base}/${clean}` : base || '/'
      },
    }
  }, [config, client, companyId, theme, signOut])

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigContext.Provider value={value}>
        <ToastProvider>{children}</ToastProvider>
        {config.reauthenticate && (
          <ReauthDialog
            open={reauthResolve !== null}
            email={config.user.email}
            reauthenticate={config.reauthenticate}
            onDone={(ok) => {
              reauthResolve?.(ok)
              setReauthResolve(null)
            }}
          />
        )}
      </ConfigContext.Provider>
    </QueryClientProvider>
  )
}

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
  const { companyId } = cfg
  const currentId = company?.id ?? null
  // Header X-Company-Id: atualizado no layout effect, que roda antes dos efeitos em que as consultas desta
  // empresa começam a buscar (as consultas buscam ao se inscrever, num efeito comum).
  useLayoutEffect(() => {
    companyId.set(currentId)
  }, [companyId, currentId])

  const selectCompany = useCallback(
    (id: string | null) => {
      if (id) storage.set(key, id)
      else storage.remove(key)
      companyId.set(id)
      setSelected(id)
    },
    [key, companyId],
  )

  const value = useMemo<SessionValue>(
    () => ({ session, company, companies, role: company?.role ?? null, selectCompany }),
    [session, company, companies, selectCompany],
  )
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

