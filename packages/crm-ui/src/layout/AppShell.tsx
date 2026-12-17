import { Building2, Check, ChevronsUpDown, LogOut, MonitorSmartphone, Menu as MenuIcon, Monitor, Moon, PanelLeftClose, PanelLeftOpen, Plus, Search, Sun, UserPlus, X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { CompanyMark } from '../components/CompanyMark'
import { ConfirmDialog } from '../components/Dialog'
import { useToast } from '../components/toast-context'
import { hasOpenLayer } from '../components/layers'
import { Menu } from '../components/Menu'
import { Avatar, Button, IconButton, Kbd } from '../components/ui'
import { cx } from '../lib/cx'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { ROLE_LABELS } from '../lib/permissions'
import { storage } from '../lib/storage'
import type { ThemePreference } from '../lib/theme'
import { CommandPalette } from './CommandPalette'
import { visibleNav } from './nav'
import { useOnChange } from '../lib/useOnChange'
import { setSignOutNotice } from '../lib/session-security'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const modKey = isMac ? '⌘' : 'Ctrl'

function isEditable(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

export function AppShell({ children }: { children: ReactNode }) {
  const { path } = useCrmConfig()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(() => storage.get('crm:sidebar') === 'collapsed')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  useOnChange(location.pathname, () => setMobileOpen(false))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
        return
      }
      if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey && !isEditable(e.target) && !hasOpenLayer()) {
        e.preventDefault()
        navigate(path('contatos/novo'))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, path])

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      storage.set('crm:sidebar', c ? 'expanded' : 'collapsed')
      return !c
    })
  }

  return (
    <div className="flex min-h-dvh bg-bg text-fg">
      <a href="#crm-main" className="sr-only z-[70] rounded-md bg-accent px-3 py-2 text-accent-fg focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Pular para o conteúdo
      </a>
      {/* barra lateral (desktop) */}
      <aside className={cx('sticky top-0 hidden h-dvh shrink-0 border-r border-line bg-sunken transition-[width] duration-150 lg:flex lg:flex-col', collapsed ? 'w-[60px]' : 'w-60')} aria-label="Barra lateral">
        <Sidebar collapsed={collapsed} onToggle={toggleCollapsed} />
      </aside>

      {/* gaveta (celular/tablet) */}
      {mobileOpen && <MobileDrawer onClose={() => setMobileOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMobileOpen(true)} onSearch={() => setPaletteOpen(true)} />
        <main id="crm-main" tabIndex={-1} className="min-w-0 flex-1 px-4 pt-5 pb-24 outline-none sm:px-6 lg:px-8 lg:pt-7 lg:pb-10">
          {children}
        </main>
      </div>
      <MobileTabBar />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  )
}

function CompanySwitcher({ collapsed }: { collapsed?: boolean }) {
  const { company, companies, selectCompany, role } = useCompany()
  const { path } = useCrmConfig()
  const navigate = useNavigate()
  const multiple = companies.length > 1
  const content = (
    <>
      <CompanyMark branding={company.branding} size={collapsed ? 'sm' : 'md'} />
      {!collapsed && (
        <span className="min-w-0 flex-1 text-left">
          <span className="block truncate text-sm font-semibold text-fg">{company.branding.displayName || company.name}</span>
          <span className="block truncate text-[12px] text-muted">{ROLE_LABELS[role]}</span>
        </span>
      )}
      {!collapsed && multiple && <ChevronsUpDown className="size-4 shrink-0 text-muted" aria-hidden />}
    </>
  )
  const cls = cx('flex w-full items-center gap-2.5 rounded-lg p-1.5 transition-colors', multiple && 'hover:bg-hover', collapsed && 'justify-center')
  if (!multiple) return <div className={cls} title={company.name}>{content}</div>
  return (
    <Menu
      label="Trocar de empresa"
      align="start"
      className="w-full"
      items={[
        { type: 'label', label: 'Empresas' },
        ...companies.map((c) => ({
          label: c.branding.displayName || c.name,
          icon: c.id === company.id ? <Check aria-hidden /> : <span />,
          onSelect: () => {
            selectCompany(c.id)
            navigate(path())
          },
        })),
        { type: 'separator' as const },
        { label: 'Ver todas as empresas', icon: <Building2 aria-hidden />, onSelect: () => { selectCompany(null); navigate(path('empresas')) } },
      ]}
      trigger={(p) => (
        <button type="button" {...p} className={cls} aria-label={`Empresa atual: ${company.name}. Trocar de empresa`}>
          {content}
        </button>
      )}
    />
  )
}

function NavList({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const { path } = useCrmConfig()
  const { role, session } = useCompany()
  const items = visibleNav(role)
  return (
    <nav aria-label="Navegação principal" className="flex flex-col gap-0.5">
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={path(it.to)}
          end={it.end || it.to === ''}
          onClick={onNavigate}
          title={collapsed ? it.label : undefined}
          className={({ isActive }) =>
            cx(
              'group relative flex h-8 items-center gap-2.5 rounded-md px-2 text-[13.5px] font-medium transition-colors',
              isActive ? 'bg-surface text-fg shadow-subtle ring-1 ring-line' : 'text-muted hover:bg-hover hover:text-fg',
              collapsed && 'justify-center px-0',
            )
          }
        >
          {({ isActive }) => (
            <>
              <it.icon className={cx('size-4 shrink-0', isActive ? 'text-accent-text' : '')} aria-hidden />
              {collapsed ? <span className="sr-only">{it.label}</span> : <span className="truncate">{it.label}</span>}
            </>
          )}
        </NavLink>
      ))}
      {session.isPlatformAdmin && (
        <NavLink
          to={path('plataforma')}
          onClick={onNavigate}
          title={collapsed ? 'Administração da plataforma' : undefined}
          className={({ isActive }) =>
            cx('mt-3 flex h-8 items-center gap-2.5 rounded-md px-2 text-[13.5px] font-medium transition-colors', isActive ? 'bg-surface text-fg ring-1 ring-line' : 'text-muted hover:bg-hover hover:text-fg', collapsed && 'justify-center px-0')
          }
        >
          <Building2 className="size-4 shrink-0" aria-hidden />
          {collapsed ? <span className="sr-only">Administração da plataforma</span> : <span className="truncate">Plataforma</span>}
        </NavLink>
      )}
    </nav>
  )
}

function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const { productName } = useCrmConfig()
  return (
    <div className="flex h-full flex-col gap-4 p-2.5">
      <div className={cx('flex items-center gap-2 px-1.5 pt-1', collapsed && 'justify-center px-0')}>
        {!collapsed && <span className="truncate text-[12px] font-semibold tracking-wide text-muted uppercase">{productName}</span>}
        <IconButton label={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'} size="sm" onClick={onToggle} className={cx(!collapsed && 'ml-auto')}>
          {collapsed ? <PanelLeftOpen className="size-4" aria-hidden /> : <PanelLeftClose className="size-4" aria-hidden />}
        </IconButton>
      </div>
      <CompanySwitcher collapsed={collapsed} />
      <NavList collapsed={collapsed} />
      <div className="mt-auto">
        <UserMenu compact={collapsed} />
      </div>
    </div>
  )
}

function MobileDrawer({ onClose }: { onClose: () => void }) {
  const { productName } = useCrmConfig()
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    panel.current?.querySelector<HTMLElement>('a,button')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  return createPortal(
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="crm-anim-fade absolute inset-0 bg-overlay" onMouseDown={onClose} aria-hidden />
      <div ref={panel} role="dialog" aria-modal="true" aria-label="Menu" className="crm-anim-left absolute inset-y-0 left-0 flex w-[min(300px,86vw)] flex-col gap-4 border-r border-line bg-sunken p-3 shadow-pop">
        <div className="flex items-center justify-between px-1.5">
          <span className="text-[12px] font-semibold tracking-wide text-muted uppercase">{productName}</span>
          <IconButton label="Fechar menu" size="sm" onClick={onClose}>
            <X className="size-4" aria-hidden />
          </IconButton>
        </div>
        <CompanySwitcher />
        <NavList onNavigate={onClose} />
        <div className="mt-auto">
          <UserMenu />
        </div>
      </div>
    </div>,
    document.body,
  )
}

const THEME_OPTIONS: Array<{ value: ThemePreference; label: string; icon: ReactNode }> = [
  { value: 'system', label: 'Tema do sistema', icon: <Monitor aria-hidden /> },
  { value: 'light', label: 'Tema claro', icon: <Sun aria-hidden /> },
  { value: 'dark', label: 'Tema escuro', icon: <Moon aria-hidden /> },
]

/** "Sair de todos os aparelhos": revoga as sessões no servidor (login recente) e sai daqui também. */
function useRevokeAll() {
  const { client, signOut } = useCrmConfig()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const confirm = async () => {
    setBusy(true)
    try {
      await client.revokeSessions()
      setSignOutNotice('revoked')
      setOpen(false)
      await signOut()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }
  const dialog = (
    <ConfirmDialog
      open={open}
      onClose={() => setOpen(false)}
      onConfirm={() => void confirm()}
      title="Sair de todos os aparelhos?"
      description="A sua conta sai do CRM em todos os computadores e celulares, inclusive neste. Para voltar, é só entrar de novo com e-mail e senha."
      confirmLabel="Sair de todos"
      loading={busy}
    />
  )
  return { openDialog: () => setOpen(true), dialog }
}

function UserMenu({ compact }: { compact?: boolean }) {
  const { user, signOut, theme } = useCrmConfig()
  const name = user.displayName || user.email || 'Você'
  const revoke = useRevokeAll()
  return (
    <>
    {revoke.dialog}
    <Menu
      label="Conta"
      align="start"
      className="w-full"
      items={[
        { type: 'label', label: user.email ?? 'Conta' },
        ...THEME_OPTIONS.map((t) => ({ label: t.label, icon: t.icon, hint: theme.pref === t.value ? 'atual' : undefined, onSelect: () => theme.setPref(t.value) })),
        { type: 'separator' as const },
        { label: 'Sair', icon: <LogOut aria-hidden />, onSelect: () => void signOut() },
        { label: 'Sair de todos os aparelhos', icon: <MonitorSmartphone aria-hidden />, onSelect: revoke.openDialog },
      ]}
      trigger={(p) => (
        <button type="button" {...p} className={cx('flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left hover:bg-hover', compact && 'justify-center')} aria-label="Conta e preferências">
          <Avatar name={name} size="sm" />
          {!compact && <span className="min-w-0 flex-1 truncate text-[13px] text-fg">{name}</span>}
        </button>
      )}
    />
    </>
  )
}

function ThemeToggle() {
  const { theme } = useCrmConfig()
  const next: ThemePreference = theme.dark ? 'light' : 'dark'
  return (
    <IconButton label={theme.dark ? 'Mudar para tema claro' : 'Mudar para tema escuro'} onClick={() => theme.setPref(next)}>
      {theme.dark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
    </IconButton>
  )
}

function Topbar({ onMenu, onSearch }: { onMenu: () => void; onSearch: () => void }) {
  const { path } = useCrmConfig()
  const { company } = useCompany()
  const navigate = useNavigate()
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-bg/85 px-3 backdrop-blur-md sm:px-5 lg:px-8">
      <IconButton label="Abrir menu" className="lg:hidden" onClick={onMenu}>
        <MenuIcon className="size-5" aria-hidden />
      </IconButton>
      <div className="flex min-w-0 items-center gap-2 lg:hidden">
        <CompanyMark branding={company.branding} size="sm" />
        <span className="truncate text-sm font-semibold">{company.branding.displayName || company.name}</span>
      </div>
      <button
        type="button"
        onClick={onSearch}
        className="hidden h-9 w-full max-w-md items-center gap-2 rounded-lg border border-line bg-surface px-3 text-left text-sm text-muted shadow-subtle transition-colors hover:border-line-strong sm:flex lg:ml-0"
        aria-label={`Buscar contatos (${modKey}+K)`}
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="flex-1 truncate">Buscar contatos…</span>
        <span className="flex items-center gap-0.5">
          <Kbd>{modKey}</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>
      <div className="ml-auto flex items-center gap-1">
        <IconButton label="Buscar contatos" className="sm:hidden" onClick={onSearch}>
          <Search className="size-5" aria-hidden />
        </IconButton>
        <ThemeToggle />
        <span className="hidden sm:contents">
          <Button variant="primary" size="sm" icon={<UserPlus className="size-4" aria-hidden />} onClick={() => navigate(path('contatos/novo'))} title="Novo contato (N)">
            Novo contato
            <Kbd onAccent className="ml-1">N</Kbd>
          </Button>
        </span>
        <IconButton label="Novo contato" className="sm:hidden" onClick={() => navigate(path('contatos/novo'))}>
          <Plus className="size-5" aria-hidden />
        </IconButton>
      </div>
    </header>
  )
}

function MobileTabBar() {
  const { path } = useCrmConfig()
  const { role } = useCompany()
  const items = visibleNav(role).filter((i) => i.mobile)
  return (
    <nav aria-label="Navegação rápida" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <ul className="mx-auto flex max-w-lg">
        {items.map((it) => (
          <li key={it.to} className="flex-1">
            <NavLink
              to={path(it.to)}
              end={it.to === ''}
              className={({ isActive }) => cx('flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium', isActive ? 'text-accent-text' : 'text-muted')}
            >
              <it.icon className="size-5" aria-hidden />
              {it.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Layout mínimo (sem empresa): seletor de empresa, plataforma, convite. */
export function BareLayout({ children, wide }: { children: ReactNode; wide?: boolean }) {
  const { productName, user, signOut } = useCrmConfig()
  return (
    <div className="min-h-dvh bg-bg text-fg">
      <header className="flex h-14 items-center justify-between border-b border-line px-4 sm:px-6">
        <span className="text-[13px] font-semibold tracking-wide text-muted uppercase">{productName}</span>
        <div className="flex items-center gap-2">
          <span className="hidden text-[13px] text-muted sm:inline">{user.email}</span>
          <ThemeToggle />
          <Button size="sm" variant="ghost" icon={<LogOut className="size-4" aria-hidden />} onClick={() => void signOut()}>
            Sair
          </Button>
        </div>
      </header>
      <main className={cx('mx-auto px-4 py-10 sm:px-6', wide ? 'max-w-3xl' : 'max-w-lg')}>{children}</main>
    </div>
  )
}

