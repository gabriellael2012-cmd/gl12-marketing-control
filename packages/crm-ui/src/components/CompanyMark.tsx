import type { Branding } from '@gl12/crm-contract'
import { type CSSProperties, useState } from 'react'
import { initials } from '../lib/format'
import { accentVars } from '../lib/theme'
import { cx } from '../lib/cx'

/**
 * Recorte da logo dentro do quadrado (só CSS, a imagem não é alterada).
 * x/y = ponto de foco em % (object-position); zoom = ampliação a partir desse ponto.
 * Útil para logos com texto embaixo ou wordmarks: mostra só o símbolo.
 */
export type LogoCrop = { x?: number; y?: number; zoom?: number; background?: string }

/**
 * Branding com o recorte opcional da logo e versões em vários tamanhos (`logoSrcSet`, formato do atributo `srcset`
 * com descritores `w`). Quem monta a edição decide; o crm-ui não conhece marca nenhuma.
 */
export type CrmBranding = Branding & { logoCrop?: LogoCrop; logoSrcSet?: string }

/** Aceita URL https ou caminho do próprio site ("/marca/logo.png"). */
function isUsableLogoUrl(url: string | undefined): url is string {
  return Boolean(url && (url.startsWith('https://') || (url.startsWith('/') && !url.startsWith('//'))))
}

const PX = { sm: 24, md: 32, lg: 48 } as const

/** Quadrado com a logo da empresa (se houver) ou as iniciais na cor da marca. */
export function CompanyMark({ branding, size = 'md', className }: { branding: CrmBranding; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const [broken, setBroken] = useState<string | null>(null)
  const s = { sm: 'size-6 text-[10px] rounded-md', md: 'size-8 text-xs rounded-lg', lg: 'size-12 text-base rounded-xl' }[size]
  const vars = accentVars(branding.primaryColor, false)
  if (isUsableLogoUrl(branding.logoUrl) && broken !== branding.logoUrl) {
    const crop = branding.logoCrop
    const focus = crop ? `${crop.x ?? 50}% ${crop.y ?? 50}%` : undefined
    const imgStyle: CSSProperties | undefined = crop
      ? { objectFit: 'cover', objectPosition: focus, transform: crop.zoom ? `scale(${crop.zoom})` : undefined, transformOrigin: focus }
      : undefined
    return (
      <span
        className={cx('inline-flex shrink-0 items-center justify-center overflow-hidden ring-1 ring-line', !crop?.background && 'bg-white', s, className)}
        style={crop?.background ? { background: crop.background } : undefined}
      >
        <img
          src={branding.logoUrl}
          srcSet={branding.logoSrcSet}
          sizes={branding.logoSrcSet ? `${PX[size]}px` : undefined}
          width={PX[size]}
          height={PX[size]}
          alt=""
          className={cx('size-full', !crop && 'object-contain')}
          style={imgStyle}
          onError={() => setBroken(branding.logoUrl ?? null)}
          referrerPolicy="no-referrer"
          decoding="async"
        />
      </span>
    )
  }
  return (
    <span
      aria-hidden
      className={cx('inline-flex shrink-0 items-center justify-center font-semibold tracking-tight', s, className)}
      style={{ background: vars['--crm-accent'], color: vars['--crm-accent-fg'] }}
    >
      {initials(branding.displayName)}
    </span>
  )
}
