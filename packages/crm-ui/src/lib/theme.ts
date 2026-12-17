import { useCallback, useEffect, useState } from 'react'
import { storage } from './storage'

/* ---------------- cor de destaque (por empresa) com contraste AA ---------------- */

type RGB = [number, number, number]

export function parseHex(hex: string): RGB | null {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(hex.trim())
  if (!m) return null
  let h = m[1]!
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

const toHex = (c: RGB) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`

function luminance([r, g, b]: RGB): number {
  const f = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

export function contrast(a: RGB, b: RGB): number {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

/** Escurece/clareia a cor até atingir o contraste mínimo contra o fundo. */
export function ensureContrast(color: RGB, bg: RGB, min = 4.5): RGB {
  const round = (c: RGB): RGB => [Math.round(c[0]), Math.round(c[1]), Math.round(c[2])]
  if (contrast(color, bg) >= min) return color
  const target: RGB = luminance(bg) > 0.5 ? [0, 0, 0] : [255, 255, 255]
  for (let t = 0.02; t <= 1; t += 0.02) {
    const c = round(mix(color, target, t)) // arredonda antes de medir (é o que vira #hex)
    if (contrast(c, bg) >= min) return c
  }
  return target
}

export type AccentVars = Record<'--crm-accent' | '--crm-accent-hover' | '--crm-accent-fg' | '--crm-accent-text', string>

// mede contra o fundo mais escuro onde o texto de destaque aparece (sunken), para garantir AA em todos
const LIGHT_BG: RGB = [244, 245, 247]
const DARK_BG: RGB = [20, 21, 24]

/** Calcula as variáveis da cor de destaque para o tema claro ou escuro. */
export function accentVars(hex: string, dark: boolean): AccentVars {
  const base = parseHex(hex) ?? [59, 91, 219]
  // No escuro, um botão muito escuro some no fundo: clareia um pouco se precisar.
  const fill = dark ? ensureContrast(base, DARK_BG, 3) : base
  const white: RGB = [255, 255, 255]
  const ink: RGB = [16, 18, 23]
  const fg = contrast(white, fill) >= 4.5 ? white : contrast(ink, fill) >= contrast(white, fill) ? ink : white
  const hover = mix(fill, dark ? white : [0, 0, 0], 0.1)
  const text = ensureContrast(base, dark ? DARK_BG : LIGHT_BG, 4.5)
  return {
    '--crm-accent': toHex(fill),
    '--crm-accent-hover': toHex(hover),
    '--crm-accent-fg': toHex(fg),
    '--crm-accent-text': toHex(text),
  }
}

export function applyAccent(hex: string, dark: boolean, el: HTMLElement = document.documentElement) {
  const vars = accentVars(hex, dark)
  for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v)
}

/* ---------------- modo claro / escuro ---------------- */

export type ThemePreference = 'system' | 'light' | 'dark'
const THEME_KEY = 'crm:theme'

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

/** Preferência salva + aplicação da classe `dark` no <html>, acompanhando o sistema quando "system". */
export function useColorScheme() {
  const [pref, setPrefState] = useState<ThemePreference>(() => (storage.get(THEME_KEY) as ThemePreference) || 'system')
  const [systemDark, setSystemDark] = useState(systemPrefersDark)

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => setSystemDark(mq.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])

  const dark = pref === 'dark' || (pref === 'system' && systemDark)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  const setPref = useCallback((p: ThemePreference) => {
    storage.set(THEME_KEY, p)
    setPrefState(p)
  }, [])

  return { pref, setPref, dark }
}
