import type { CompanySummary } from '@gl12/crm-contract'
import type { CrmBranding } from '@gl12/crm-ui'

/** Cores fixas das marcas da edição privada (docs/CRM_PRODUTO.md). */
export const BRAND_COLORS: Record<string, string> = {
  'gl12-studios': '#2F6BFF',
  'gl12-consulting': '#E8322F',
  surgilar: '#B8892D',
}

/**
 * Logos oficiais (originais em assets/marca/, intactos). A interface usa só os ÍCONES otimizados gerados por
 * `apps/web/scripts/gerar-logos.py` em public/marca/ (64/128/256 px, WebP + PNG): o símbolo de cada marca já
 * recortado em quadrado (Studios sem o texto de baixo; SurgiLar só o símbolo do wordmark). A logo original da
 * Studios tem ~1 MB; o ícone de 128 px tem ~3 KB.
 */
const icon = (brand: string, sizes: number[]): Pick<CrmBranding, 'logoUrl' | 'logoSrcSet'> => ({
  logoUrl: `/marca/${brand}-icone-128.webp`,
  logoSrcSet: sizes.map((s) => `/marca/${brand}-icone-${s}.webp ${s}w`).join(', '),
})

export const BRAND_LOGOS: Record<string, Pick<CrmBranding, 'logoUrl' | 'logoSrcSet'>> = {
  'gl12-studios': icon('gl12-studios', [64, 128, 256]),
  'gl12-consulting': icon('gl12-consulting', [64, 128, 256]),
  // a arte da SurgiLar tem 214 px de altura: não há ícone de 256 (não ampliamos)
  surgilar: icon('surgilar', [64, 128]),
}

export function privadoBranding(c: CompanySummary): CrmBranding {
  return {
    ...c.branding,
    displayName: c.branding?.displayName || c.name,
    primaryColor: BRAND_COLORS[c.id] ?? c.branding?.primaryColor ?? '#E8322F',
    ...BRAND_LOGOS[c.id],
  }
}
