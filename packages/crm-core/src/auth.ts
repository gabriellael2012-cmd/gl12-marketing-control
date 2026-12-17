import type { NextFunction, Request, Response } from 'express'
import type { Firestore } from 'firebase-admin/firestore'
import { logError } from './log.js'
import { rolesFromUserDoc } from './permissions.js'
import { CrmError, USERS_COLLECTION, type AuthenticatedUser } from './types.js'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser
    }
  }
}

/** O que precisamos do token decodificado (subconjunto de DecodedIdToken do firebase-admin). */
export type VerifiedToken = { uid: string; email?: string; email_verified?: boolean; name?: string; /** segundos (epoch) do último login com senha */ auth_time?: number }
export type VerifyIdToken = (token: string) => Promise<VerifiedToken>

/** Monta o usuário a partir do token verificado + `users/{uid}` (papéis por empresa; aceita o formato antigo). */
export function userFromDoc(token: VerifiedToken, data: Record<string, unknown> | undefined): AuthenticatedUser {
  const displayName = typeof data?.displayName === 'string' && data.displayName ? data.displayName : token.name ?? null
  return {
    uid: token.uid,
    email: token.email ? token.email.toLowerCase() : null,
    emailVerified: token.email_verified === true,
    ...(typeof token.auth_time === 'number' ? { authTime: token.auth_time } : {}),
    displayName,
    companyRoles: rolesFromUserDoc(data),
  }
}

/**
 * Valida o token do Firebase (`Authorization: Bearer <ID token>`) e carrega os papéis do usuário por empresa
 * a partir de `users/{uid}`. Usuário sem documento entra com nenhuma empresa (pode ver /session e aceitar
 * convite); as rotas de empresa recusam com 403. Nenhuma rota confia em companyId vindo do cliente.
 * `verifyIdToken` é injetável (testes); em produção é `auth.verifyIdToken(token, true)` (checa revogação:
 * "sair de todos os dispositivos" invalida os tokens antigos na hora).
 *
 * E-mail verificado é OBRIGATÓRIO para usar qualquer rota (403 com `code: 'email_not_verified'`), exceto para
 * os uids em `emailVerificationExemptUids` (env EMAIL_VERIFICATION_EXEMPT_UIDS; decisão do dono: só ele).
 */
export function createRequireAuth(opts: { db: Firestore; verifyIdToken: VerifyIdToken; emailVerificationExemptUids?: Iterable<string> }) {
  const exempt = new Set(opts.emailVerificationExemptUids ?? [])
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
    if (token.email_verified !== true && !exempt.has(token.uid)) {
      res.status(403).json({ error: 'Confirme o seu e-mail para usar o CRM. Abra o link que enviamos e depois entre de novo.', code: 'email_not_verified' })
      return
    }
    try {
      const snap = await opts.db.collection(USERS_COLLECTION).doc(token.uid).get()
      req.user = userFromDoc(token, snap.data())
    } catch (e) {
      logError('auth: falha ao carregar usuário', e)
      res.status(500).json({ error: 'Erro interno.' })
      return
    }
    next()
  }
}

/** Tempo máximo desde o último login com senha para ações sensíveis (padrão: 10 minutos). */
export const RECENT_LOGIN_MAX_AGE_SEC = 10 * 60

/**
 * Ações destrutivas ou sensíveis exigem login RECENTE (claim `auth_time` do token, checado aqui no servidor).
 * Sem `auth_time` ou mais velho que `maxAgeSec` → 403 `code: 'reauth_required'`; a interface pede a senha de novo
 * (reautenticação no Firebase) e repete a ação. `nowMs` = relógio real (o `auth_time` vem do Firebase).
 */
export function assertRecentLogin(user: AuthenticatedUser, maxAgeSec = RECENT_LOGIN_MAX_AGE_SEC, nowMs = Date.now()) {
  const age = typeof user.authTime === 'number' ? nowMs / 1000 - user.authTime : Infinity
  if (!(age <= maxAgeSec)) throw new CrmError(403, 'Por segurança, confirme a sua senha para continuar.', { code: 'reauth_required' })
}
