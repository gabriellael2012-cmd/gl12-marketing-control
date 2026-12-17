import type { NextFunction, Request, Response } from 'express'
import type { Firestore } from 'firebase-admin/firestore'
import { rolesFromUserDoc } from './permissions.js'
import { USERS_COLLECTION, type AuthenticatedUser } from './types.js'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser
    }
  }
}

/** O que precisamos do token decodificado (subconjunto de DecodedIdToken do firebase-admin). */
export type VerifiedToken = { uid: string; email?: string; email_verified?: boolean; name?: string }
export type VerifyIdToken = (token: string) => Promise<VerifiedToken>

/** Monta o usuário a partir do token verificado + `users/{uid}` (papéis por empresa; aceita o formato antigo). */
export function userFromDoc(token: VerifiedToken, data: Record<string, unknown> | undefined): AuthenticatedUser {
  const displayName = typeof data?.displayName === 'string' && data.displayName ? data.displayName : token.name ?? null
  return {
    uid: token.uid,
    email: token.email ? token.email.toLowerCase() : null,
    emailVerified: token.email_verified === true,
    displayName,
    companyRoles: rolesFromUserDoc(data),
  }
}

/**
 * Valida o token do Firebase (`Authorization: Bearer <ID token>`) e carrega os papéis do usuário por empresa
 * a partir de `users/{uid}`. Usuário sem documento entra com nenhuma empresa (pode ver /session e aceitar
 * convite); as rotas de empresa recusam com 403. Nenhuma rota confia em companyId vindo do cliente.
 * `verifyIdToken` é injetável (testes); em produção é `auth.verifyIdToken(token, true)` (checa revogação).
 */
export function createRequireAuth(opts: { db: Firestore; verifyIdToken: VerifyIdToken }) {
  return async function requireAuth(req: Request, res: Response, next: NextFunction) {
    const header = req.headers.authorization
    if (typeof header !== 'string' || !header.startsWith('Bearer ') || header.length > 8192) {
      res.status(401).json({ error: 'Token de autenticação ausente.' })
      return
    }
    let token: VerifiedToken
    try {
      token = await opts.verifyIdToken(header.slice('Bearer '.length).trim())
    } catch {
      res.status(401).json({ error: 'Token inválido ou expirado.' })
      return
    }
    try {
      const snap = await opts.db.collection(USERS_COLLECTION).doc(token.uid).get()
      req.user = userFromDoc(token, snap.data())
    } catch (e) {
      console.error('Falha ao carregar usuário:', e)
      res.status(500).json({ error: 'Erro interno.' })
      return
    }
    next()
  }
}
