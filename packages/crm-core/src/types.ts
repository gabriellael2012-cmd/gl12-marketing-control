// Tipos internos do núcleo do CRM. Os formatos trocados com a interface (DTOs) vêm de
// @gl12/crm-contract — aqui ficam só coleções, erro e o usuário autenticado.
import type { Edition, Role } from '@gl12/crm-contract'
import { ROLES } from '@gl12/crm-contract'

export { ROLES }
export type { Edition, Role }

/** Coleções do CRM com `companyId` (escopo por empresa). */
export const CRM_COLLECTIONS = [
  'crm_contacts',
  'crm_deals',
  'crm_pipelines',
  'crm_activities',
  'crm_tasks',
  'crm_content_sources',
  'crm_suggestions',
  'crm_settings',
  'crm_invites',
  'crm_companies',
] as const
export type CrmCollection = (typeof CRM_COLLECTIONS)[number]

/** Coleção de auditoria: só inserção, sem update/delete em nenhum caminho do código. */
export const AUDIT_COLLECTION = 'crm_audit'
/** Usuários do sistema (papéis por empresa). Fora do escopo por empresa: um usuário pode ter várias. */
export const USERS_COLLECTION = 'users'

/** Nome usado na auditoria para coisas que não são documentos crm_* (equipe, exportação, importação). */
export type AuditTarget = CrmCollection | 'users' | 'crm_exports' | 'crm_imports' | 'crm_sessions'

export type InternalAuditEntry = {
  companyId: string
  actorUid: string
  action: 'create' | 'update' | 'delete'
  collection: AuditTarget
  docId: string
  before: Record<string, unknown> | null
  after: Record<string, unknown> | null
  at: string
}

/**
 * Usuário autenticado (preenchido pelo middleware `requireAuth`).
 * `companyRoles`: papel do usuário EM CADA empresa. Vem de `users/{uid}` no Firestore; o formato antigo
 * (`companyIds[]` + `role` único) é convertido para este mapa (o papel único vale para todas as empresas).
 */
export type AuthenticatedUser = {
  uid: string
  email: string | null
  emailVerified: boolean
  /** segundos (epoch) do último login com senha (claim auth_time) — base da reautenticação recente */
  authTime?: number
  displayName: string | null
  companyRoles: Record<string, Role>
}

/** Quem age e em qual empresa: resolvido por requisição (empresa pedida ∩ empresas do usuário). */
export type Actor = { uid: string; companyId: string; role: Role }

export type Doc = Record<string, unknown>
export type WithId<T = Doc> = T & { id: string }

export type CrmErrorStatus = 400 | 401 | 403 | 404 | 409 | 410 | 413 | 429 | 501
export class CrmError extends Error {
  status: CrmErrorStatus
  extra?: Record<string, unknown>
  constructor(status: CrmErrorStatus, message: string, extra?: Record<string, unknown>) {
    super(message)
    this.status = status
    this.extra = extra
  }
}

export const notFound = () => new CrmError(404, 'Não encontrado.')
export const forbidden = (msg = 'Sem permissão para esta ação.') => new CrmError(403, msg)
