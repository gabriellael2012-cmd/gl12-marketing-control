import type { CompanySettings, Role } from '@gl12/crm-contract'

/**
 * O que cada papel pode fazer NA INTERFACE (esconde/desabilita o que o servidor recusaria).
 * O servidor continua sendo a autoridade: ver docs/CRM_SPEC.md §4 e o contrato.
 */
export type Action =
  | 'contact.delete'
  | 'contact.export'
  | 'contact.assign'
  | 'contact.import'
  | 'contentSource.manage'
  | 'pipeline.manage'
  | 'deal.delete'
  | 'deal.assign'
  | 'task.assign'
  | 'task.deleteAny'
  | 'settings.manage'
  | 'members.view'
  | 'members.manage'
  | 'audit.view'

const MATRIX: Record<Action, readonly Role[]> = {
  'contact.delete': ['admin'],
  'contact.export': ['admin', 'gestor'],
  'contact.assign': ['admin', 'gestor'],
  'contact.import': ['admin', 'gestor'],
  'contentSource.manage': ['admin', 'gestor'],
  'pipeline.manage': ['admin'],
  'deal.delete': ['admin'],
  'deal.assign': ['admin', 'gestor'],
  'task.assign': ['admin', 'gestor'],
  'task.deleteAny': ['admin', 'gestor'],
  'settings.manage': ['admin'],
  'members.view': ['admin', 'gestor', 'atendente'], // atendente: só leitura (nome + papel, sem e-mail)
  'members.manage': ['admin'],
  'audit.view': ['admin'],
}

export function can(role: Role | undefined | null, action: Action): boolean {
  if (!role) return false
  return MATRIX[action].includes(role)
}

/** Atendente não vê valores se a empresa esconder. */
export function canSeeValues(role: Role | undefined | null, settings: Pick<CompanySettings, 'hideValuesFromAtendente'> | undefined): boolean {
  if (role !== 'atendente') return true
  return !settings?.hideValuesFromAtendente
}

export const ROLE_LABELS: Record<Role, string> = { admin: 'Administrador', gestor: 'Gestor', atendente: 'Atendente' }
export const ROLE_HINTS: Record<Role, string> = {
  admin: 'Tudo, inclusive equipe, funis, configurações, auditoria e apagar contatos.',
  gestor: 'Todo o CRM da empresa, menos apagar contatos, editar funis e configurações.',
  atendente: 'Só os contatos, negócios e tarefas dele ou sem dono.',
}
