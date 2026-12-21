// @gl12/crm-core/web — edição SEM SERVIDOR (plano Spark): o núcleo rodando no navegador. O site monta o pacote
// trocando `firebase-admin/firestore` por ./admin-firestore.ts e `node:crypto` por ./node-crypto.ts (ver o
// vite.config.ts de apps/web e apps/crm-universal-web).
export { createLocalApi, type LocalApiOptions, type LocalAuthUser } from './local-api.js'
export { webFirestore, type WebSdk } from './adapter.js'
export { addServerlessMember, seedServerless, type ServerlessOwner, type SeedReport } from '../serverless-seed.js'
export { MEMBERS, MEMBER_EMAILS, memberDocId } from './team-local.js'
