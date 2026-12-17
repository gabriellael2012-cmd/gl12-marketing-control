import type { Role } from '@gl12/crm-contract'
import { CalendarCheck, FileUp, KanbanSquare, LayoutDashboard, type LucideIcon, ScrollText, Settings, Users } from 'lucide-react'
import { type Action, can } from '../lib/permissions'

export type NavItem = { to: string; label: string; icon: LucideIcon; action?: Action; end?: boolean; mobile?: boolean }

export const NAV_ITEMS: NavItem[] = [
  { to: '', label: 'Hoje', icon: CalendarCheck, end: true, mobile: true },
  { to: 'funil', label: 'Funil', icon: KanbanSquare, mobile: true },
  { to: 'contatos', label: 'Contatos', icon: Users, mobile: true },
  { to: 'painel', label: 'Painel', icon: LayoutDashboard, mobile: true },
  { to: 'importar', label: 'Importar CSV', icon: FileUp, action: 'contact.import' },
  { to: 'configuracoes', label: 'Configurações', icon: Settings },
  { to: 'auditoria', label: 'Auditoria', icon: ScrollText, action: 'audit.view' },
]

export const visibleNav = (role: Role) => NAV_ITEMS.filter((n) => !n.action || can(role, n.action))
