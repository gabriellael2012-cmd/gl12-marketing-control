// Tipos do CRM (Módulo F, fase 1). Ver docs/CRM_SPEC.md.
// Toda coleção crm_* guarda `companyId`; o valor vem SEMPRE do usuário autenticado.

export const CRM_COLLECTIONS = [
  'crm_contacts',
  'crm_deals',
  'crm_pipelines',
  'crm_activities',
  'crm_tasks',
  'crm_content_sources',
  'crm_suggestions',
] as const
export type CrmCollection = (typeof CRM_COLLECTIONS)[number]

/** Coleção de auditoria: só inserção, sem update/delete em nenhum caminho do código. */
export const AUDIT_COLLECTION = 'crm_audit'

export const ROLES = ['admin', 'gestor', 'atendente'] as const
export type Role = (typeof ROLES)[number]

export type AuditEntry = {
  companyId: string
  actorUid: string
  action: 'create' | 'update' | 'delete'
  collection: CrmCollection
  docId: string
  before: Record<string, unknown> | null
  after: Record<string, unknown> | null
  at: string
}

export class CrmError extends Error {
  constructor(
    public status: 400 | 403 | 404 | 409,
    message: string,
    public extra?: Record<string, unknown>,
  ) {
    super(message)
  }
}
