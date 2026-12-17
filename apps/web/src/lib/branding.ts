import type { CompanySummary } from '@gl12/crm-contract'
import type { CrmBranding } from '@gl12/crm-ui'

/** Cores fixas das marcas da edição privada (docs/CRM_PRODUTO.md). */
export const BRAND_COLORS: Record<string, string> = {
  'gl12-studios': '#2F6BFF',
  'gl12-consulting': '#E8322F',
  surgilar: '#B8892D',
}

/**
 * Logos oficiais (assets/marca/, copiadas para public/marca/). O recorte é só CSS:
 * Studios mostra o "G" sem o texto de baixo; SurgiLar mostra só o símbolo do wordmark.
 */
export const BRAND_LOGOS: Record<string, Pick<CrmBranding, 'logoUrl' | 'logoCrop'>> = {
  'gl12-studios': { logoUrl: '/marca/gl12-studios-logo.png', logoCrop: { x: 50, y: 40, zoom: 1.5, background: '#0C4BFD' } },
  'gl12-consulting': { logoUrl: '/marca/gl12-consulting-logo.png', logoCrop: { x: 50, y: 50, zoom: 1.04, background: '#D42A28' } },
  surgilar: { logoUrl: '/marca/surgilar-logo.png', logoCrop: { x: 0, y: 50, zoom: 1.22 } },
}

export function privadoBranding(c: CompanySummary): CrmBranding {
  return {
    ...c.branding,
    displayName: c.branding?.displayName || c.name,
    primaryColor: BRAND_COLORS[c.id] ?? c.branding?.primaryColor ?? '#2F6BFF',
    ...BRAND_LOGOS[c.id],
  }
}
