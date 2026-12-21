import { type CrmEditionConfig, CrmApp, CrmProvider } from '@gl12/crm-ui'
import { useMemo } from 'react'
import { useAuth } from '../contexts/auth-context'
import { app, auth, getAppCheckToken, idleTimeoutMinutes, useEmulators } from '../lib/firebase'
import { localCrmFetch, semServidor } from '../lib/sem-servidor'
import { privadoBranding } from '../lib/branding'

const apiBaseUrl = import.meta.env.VITE_CRM_API_URL || '/api/crm'
/** Sem servidor: as chamadas /api/crm são respondidas aqui no navegador (ver lib/sem-servidor.ts). */
const localFetch = semServidor && app && auth ? localCrmFetch(app, auth, useEmulators) : undefined

export default function CrmRoot() {
  const { user, logout, getIdToken, reauthenticate, sendVerification, refreshVerification } = useAuth()
  const config = useMemo<CrmEditionConfig>(
    () => ({
      edition: 'privado',
      basePath: '/crm',
      apiBaseUrl,
      getToken: getIdToken,
      ...(localFetch ? { fetch: localFetch } : {}),
      user: { uid: user?.uid ?? '', email: user?.email ?? null, displayName: user?.displayName ?? null },
      signOut: logout,
      reauthenticate,
      emailVerification: { send: sendVerification, refresh: refreshVerification },
      idleTimeoutMinutes,
      getAppCheckToken,
      productName: 'GL12 Consulting CRM',
      brandingFor: privadoBranding,
      inviteUrl: (code) => `${window.location.origin}/crm/convite/${encodeURIComponent(code)}`,
      brandingEditable: false,
    }),
    [user?.uid, user?.email, user?.displayName, logout, getIdToken, reauthenticate, sendVerification, refreshVerification],
  )
  return (
    <CrmProvider config={config}>
      <CrmApp />
    </CrmProvider>
  )
}
