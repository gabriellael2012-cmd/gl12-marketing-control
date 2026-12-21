// Substituto de `firebase-admin/firestore` no NAVEGADOR (o site troca a importação por este arquivo ao montar o
// pacote). O núcleo só usa daqui os marcadores abaixo; o adaptador (web/adapter.ts) os converte para o SDK web.
// Tipos continuam vindo do pacote verdadeiro (só na checagem de tipos, nunca no navegador).

export const FieldValue = {
  delete: () => ({ methodName: 'FieldValue.delete' }),
  serverTimestamp: () => ({ methodName: 'FieldValue.serverTimestamp' }),
}

export const AggregateField = {
  sum: (field: string) => ({ aggregateType: 'sum', _field: field }),
}

/** Usado só pela versão com servidor; no navegador nunca é chamado. */
export function getFirestore(): never {
  throw new Error('getFirestore (Admin SDK) não existe no navegador.')
}
