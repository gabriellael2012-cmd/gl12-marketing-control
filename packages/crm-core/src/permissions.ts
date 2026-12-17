import { CrmError, ROLES, type Actor, type AuthenticatedUser, type CrmCollection, type Role } from './types.js'

export type Action = 'read' | 'write' | 'delete'

const ALL: Action[] = ['read', 'write', 'delete']
// Matriz do docs/CRM_SPEC.md §4 (refinada por rota nos serviços: o atendente só enxerga o que é dele ou
// sem dono; tarefas podem ser apagadas pelo próprio dono; exportar/importar é admin/gestor).
const MATRIX: Record<Role, Partial<Record<CrmCollection, Action[]>>> = {
  admin: {
    crm_contacts: ALL,
    crm_deals: ALL,
    crm_pipelines: ALL,
    crm_activities: ALL,
    crm_tasks: ALL,
    crm_content_sources: ALL,
    crm_suggestions: ALL,
    crm_settings: ['read', 'write'],
    crm_invites: ALL,
    crm_companies: ['read'],
  },
  gestor: {
    crm_contacts: ['read', 'write'],
    crm_deals: ['read', 'write'],
    crm_pipelines: ['read'],
    crm_activities: ['read', 'write'],
    crm_tasks: ['read', 'write', 'delete'],
    crm_content_sources: ['read', 'write'],
    crm_suggestions: ['read', 'write'],
    crm_settings: ['read'],
    crm_companies: ['read'],
  },
  atendente: {
    crm_contacts: ['read', 'write'],
    crm_deals: ['read', 'write'],
    crm_pipelines: ['read'],
    crm_activities: ['read', 'write'],
    crm_tasks: ['read', 'write'],
    crm_content_sources: ['read'],
    crm_suggestions: ['read', 'write'],
    crm_settings: ['read'],
    crm_companies: ['read'],
  },
}

export const isRole = (r: unknown): r is Role => typeof r === 'string' && (ROLES as readonly string[]).includes(r)

export function can(role: string, collection: CrmCollection, action: Action): boolean {
  if (!isRole(role)) return false // papel desconhecido: nega
  return MATRIX[role][collection]?.includes(action) ?? false
}

export function assertCan(actor: Pick<Actor, 'role'>, collection: CrmCollection, action: Action) {
  if (!can(actor.role, collection, action)) throw new CrmError(403, 'Sem permissão para esta ação.')
}

export function assertRole(actor: Pick<Actor, 'role'>, ...roles: Role[]) {
  if (!roles.includes(actor.role)) throw new CrmError(403, 'Sem permissão para esta ação.')
}

/**
 * Papéis efetivos a partir do documento `users/{uid}`.
 * - Formato novo: `companyRoles: { [companyId]: Role }` (tem precedência).
 * - Formato antigo: `companyIds: string[]` + `role` único (vale para todas as empresas listadas).
 * Papéis desconhecidos são descartados (negam acesso).
 */
export function rolesFromUserDoc(data: Record<string, unknown> | undefined): Record<string, Role> {
  if (!data) return {}
  const out: Record<string, Role> = {}
  const cr = data.companyRoles
  if (cr && typeof cr === 'object' && !Array.isArray(cr)) {
    for (const [cid, role] of Object.entries(cr as Record<string, unknown>)) if (cid && isRole(role)) out[cid] = role
    return out
  }
  if (Array.isArray(data.companyIds) && isRole(data.role)) {
    for (const cid of data.companyIds) if (typeof cid === 'string' && cid) out[cid] = data.role
  }
  return out
}

/**
 * Decide a empresa da operação e o papel do usuário NELA. O cliente pode PEDIR uma empresa
 * (header X-Company-Id), mas só vale se for uma das empresas do usuário (`allowed`).
 * Nunca devolve uma empresa que o usuário não tem.
 */
export function resolveActor(user: AuthenticatedUser, requested?: string, allowed: (companyId: string) => boolean = () => true): Actor {
  const mine = Object.keys(user.companyRoles).filter(allowed)
  if (requested !== undefined) {
    if (!mine.includes(requested)) throw new CrmError(403, 'Sem acesso a esta empresa.')
    return { uid: user.uid, companyId: requested, role: user.companyRoles[requested] }
  }
  if (mine.length === 1) return { uid: user.uid, companyId: mine[0], role: user.companyRoles[mine[0]] }
  if (mine.length === 0) throw new CrmError(403, 'Você ainda não tem acesso a nenhuma empresa.')
  throw new CrmError(400, 'Informe a empresa (cabeçalho X-Company-Id).')
}

/** Atendente só enxerga/age no que é dele ou sem dono (`ownerId === ''`). */
export const NO_OWNER = ''
export const visibleTo = (actor: Actor, ownerId: unknown) =>
  actor.role !== 'atendente' || ownerId === actor.uid || ownerId === NO_OWNER
