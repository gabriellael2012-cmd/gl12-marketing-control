import { randomBytes } from 'node:crypto'

/** Texto aleatório do gerador criptográfico, em base64url (no navegador, `node:crypto` é trocado por web/node-crypto.ts). */
export const randomId = (bytes = 12) => randomBytes(bytes).toString('base64url')
