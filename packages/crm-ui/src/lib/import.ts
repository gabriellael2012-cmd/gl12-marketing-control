import type { ContactInput, ImportPreviewResponse, ImportRowResult, ImportRowStatus } from '@gl12/crm-contract'

/**
 * Situação da linha (contrato v1.2). Atenção: `ok` só diz que não há erro de validação; um duplicado também vem com
 * `ok: true`. Servidor antigo sem `status`: deduz de `errors` e `duplicateOf`.
 */
export function rowStatus(r: ImportRowResult): ImportRowStatus {
  return r.status ?? (r.errors.length ? 'invalid' : r.duplicateOf ? 'duplicate' : 'valid')
}

/** Linhas que serão gravadas: só as válidas. Duplicados nunca entram (o contato já existe ou repete outra linha). */
export function rowsToCommit(preview: ImportPreviewResponse): ContactInput[] {
  return preview.rows.filter((r) => r.data && rowStatus(r) === 'valid').map((r) => r.data!)
}
