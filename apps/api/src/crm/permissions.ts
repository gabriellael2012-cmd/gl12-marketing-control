import type { AuthenticatedUser } from '../types/express.js'
import { CrmError, ROLES, type CrmCollection, type Role } from './types.js'

export type Action = 'read' | 'write' | 'delete'

// Matriz do docs/CRM_SPEC.md §4. `atendente` é refinado por responsável na fase 2 (contatos).
// Funis (crm_pipelines) e catálogo de origens: só admin edita.
const MATRIX: Record<Role, Partial<Record<CrmCollection, Action[]>>> = {
  admin: Object.fromEntries(
    ['crm_contacts', 'crm_deals', 'crm_pipelines', 'crm_activities', 'crm_tasks', 'crm_content_sources', 'crm_suggestions'].map(
      (c) => [c, ['read', 'write', 'delete']],
    ),
  ),
  gestor: {
    crm_contacts: ['read', 'write'],
    crm_deals: ['read', 'write'],
    crm_pipelines: ['read'],
    crm_activities: ['read', 'write'],
    crm_tasks: ['read', 'write'],
    crm_content_sources: ['read', 'write'],
    crm_suggestions: ['read', 'write'],
  },
  atendente: {
    crm_contacts: ['read', 'write'],
    crm_deals: ['read', 'write'],
    crm_pipelines: ['read'],
    crm_activities: ['read', 'write'],
    crm_tasks: ['read', 'write'],
    crm_content_sources: ['read'],
    crm_suggestions: ['read', 'write'],
  },
}

export function can(role: string, collection: CrmCollection, action: Action): boolean {
  if (!(ROLES as readonly string[]).includes(role)) return false // papel desconhecido: nega
  return MATRIX[role as Role][collection]?.includes(action) ?? false
}

export function assertCan(user: AuthenticatedUser, collection: CrmCollection, action: Action) {
  if (!can(user.role, collection, action)) throw new CrmError(403, 'Sem permissão para esta ação.')
}

/**
 * Decide a empresa da operação. O cliente pode PEDIR uma empresa (ex.: usuário com
 * acesso a duas), mas só vale se estiver em `user.companyIds` (carregado do Firestore
 * pelo middleware). Nunca devolve um companyId que o usuário não tem.
 */
export function resolveCompany(user: AuthenticatedUser, requested?: string): string {
  if (requested !== undefined) {
    if (!user.companyIds.includes(requested)) throw new CrmError(403, 'Sem acesso a esta empresa.')
    return requested
  }
  if (user.companyIds.length === 1) return user.companyIds[0]
  throw new CrmError(400, 'Informe a empresa (companyId).')
}
