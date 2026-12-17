import express from 'express'
import { getAppCheck } from 'firebase-admin/app-check'
import { appCheckGuard, applyHttpHardening, createCrmRouter, createRequireAuth, crmErrorHandler, parseOrigins, parseTrustProxy, parseUidList, type FirebaseFromEnv } from '@gl12/crm-core'

/**
 * App HTTP do GL12 Marketing Control + CRM Privado (edição "privado"). Separado do `index.ts` (que só faz o
 * `listen`) para ser testado. Sem Firebase configurado, as rotas /api respondem 503 (nada é inventado).
 */
export function createApp(fb: FirebaseFromEnv, env: NodeJS.ProcessEnv = process.env) {
  const production = env.NODE_ENV === 'production'
  const app = express()
  applyHttpHardening(app, { corsOrigins: parseOrigins(env.CORS_ORIGINS, env.NODE_ENV), production, trustProxy: parseTrustProxy(env.TRUST_PROXY), trustProxyDebug: env.TRUST_PROXY_DEBUG === '1' })

  app.get('/health', (_req, res) => { res.json({ status: 'ok' }) })

  if (fb.ok) {
    // Token sempre verificado com checagem de revogação (true): "sair de todos os dispositivos" vale na hora.
    // E-mail verificado obrigatório em toda rota, menos para os uids isentos (o dono).
    const exempt = parseUidList(env.EMAIL_VERIFICATION_EXEMPT_UIDS)
    const requireAuth = createRequireAuth({ db: fb.db, verifyIdToken: (t) => fb.auth.verifyIdToken(t, true), emailVerificationExemptUids: exempt })
    // App Check opcional (desligado por padrão): APP_CHECK_ENFORCE=true exige o token do app registrado no projeto.
    if (env.APP_CHECK_ENFORCE === 'true') app.use('/api', appCheckGuard((t) => getAppCheck(fb.app).verifyToken(t)))
    // Rota de teste: confirma que o token foi validado e mostra as empresas/papéis do usuário.
    app.get('/api/me', requireAuth, (req, res) => { res.json({ user: req.user }) })
    app.use('/api/crm', createCrmRouter({
      db: fb.db,
      authenticate: requireAuth,
      edition: 'privado',
      // Aceitar convite exige e-mail verificado para todos (inclusive no emulador), menos estes uids (o dono).
      emailVerificationExemptUids: exempt,
      // Login recente exigido nas ações sensíveis: padrão 600 s; o ambiente só pode DIMINUIR (1–600), nunca afrouxar.
      recentLoginMaxAgeSec: recentLoginMaxAge(env.RECENT_LOGIN_MAX_AGE_SEC),
      // "Sair de todos os dispositivos" (POST /api/crm/session/revoke)
      revokeSessions: (uid) => fb.auth.revokeRefreshTokens(uid),
      // Nome informado ao aceitar convite também no Firebase Auth (v1.5).
      updateDisplayName: async (uid, displayName) => { await fb.auth.updateUser(uid, { displayName }) },
    }))
  } else {
    app.use('/api', (_req, res) => { res.status(503).json({ error: 'Autenticação não configurada no servidor.' }) })
  }

  app.use((_req, res) => { res.status(404).json({ error: 'Rota não encontrada.' }) })
  app.use(crmErrorHandler)
  return app
}

/** RECENT_LOGIN_MAX_AGE_SEC: inteiro de 1 a 600 (só para deixar mais rígido, ex.: testes ponta a ponta). */
function recentLoginMaxAge(raw: string | undefined): number | undefined {
  const n = raw ? Number(raw) : Number.NaN
  return Number.isInteger(n) && n >= 1 && n <= 600 ? n : undefined
}
