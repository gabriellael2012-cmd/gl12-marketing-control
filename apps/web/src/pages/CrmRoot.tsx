import { type CrmEditionConfig, CrmApp, CrmProvider } from '@gl12/crm-ui'
import { useMemo } from 'react'
import { useAuth } from '../contexts/auth-context'
import { privadoBranding } from '../lib/branding'

const apiBaseUrl = import.meta.env.VITE_CRM_API_URL || '/api/crm'

export default function CrmRoot() {
  const { user, logout, getIdToken } = useAuth()
  const config = useMemo<CrmEditionConfig>(
    () => ({
      edition: 'privado',
      basePath: '/crm',
      apiBaseUrl,
      getToken: getIdToken,
      user: { uid: user?.uid ?? '', email: user?.email ?? null, displayName: user?.displayName ?? null },
      signOut: logout,
      productName: 'GL12 CRM',
      brandingFor: privadoBranding,
      inviteUrl: (code) => `${window.location.origin}/crm/convite/${encodeURIComponent(code)}`,
      brandingEditable: false,
    }),
    [user?.uid, user?.email, user?.displayName, logout, getIdToken],
  )
  return (
    <CrmProvider config={config}>
      <CrmApp />
    </CrmProvider>
  )
}
