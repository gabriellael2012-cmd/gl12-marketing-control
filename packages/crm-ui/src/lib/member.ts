import type { MemberListItem } from '@gl12/crm-contract'

/**
 * Como mostrar um membro: nome; senão e-mail (admin/gestor); senão o e-mail mascarado que o servidor manda ao
 * atendente para contas antigas sem nome ("m•••@dominio.com"); senão `fallback`.
 */
export const memberLabel = (m: MemberListItem | undefined, fallback = 'Outro membro') => m?.displayName || m?.email || m?.emailHint || fallback
