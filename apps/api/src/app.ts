import express from 'express'
import { applyHttpHardening, createCrmRouter, createRequireAuth, crmErrorHandler, parseOrigins, type FirebaseFromEnv } from '@gl12/crm-core'

/**
 * App HTTP do GL12 Marketing Control + CRM Privado (edição "privado"). Separado do `index.ts` (que só faz o
 * `listen`) para ser testado. Sem Firebase configurado, as rotas /api respondem 503 (nada é inventado).
 */
export function createApp(fb: FirebaseFromEnv, env: NodeJS.ProcessEnv = process.env) {
  const production = env.NODE_ENV === 'production'
  const app = express()
  applyHttpHardening(app, { corsOrigins: parseOrigins(env.CORS_ORIGINS, env.NODE_ENV), production, trustProxy: env.TRUST_PROXY === '1' })

  app.get('/health', (_req, res) => { res.json({ status: 'ok' }) })

  if (fb.ok) {
    const requireAuth = createRequireAuth({ db: fb.db, verifyIdToken: (t) => fb.auth.verifyIdToken(t, true) })
    // Rota de teste: confirma que o token foi validado e mostra as empresas/papéis do usuário.
    app.get('/api/me', requireAuth, (req, res) => { res.json({ user: req.user }) })
    app.use('/api/crm', createCrmRouter({
      db: fb.db,
      authenticate: requireAuth,
      edition: 'privado',
      // Aceitar convite exige e-mail verificado (padrão). No emulador o padrão é não exigir, para testes locais.
      inviteRequiresVerifiedEmail: env.INVITE_REQUIRE_VERIFIED_EMAIL ? env.INVITE_REQUIRE_VERIFIED_EMAIL === 'true' : fb.mode !== 'emulator',
    }))
  } else {
    app.use('/api', (_req, res) => { res.status(503).json({ error: 'Autenticação não configurada no servidor.' }) })
  }

  app.use((_req, res) => { res.status(404).json({ error: 'Rota não encontrada.' }) })
  app.use(crmErrorHandler)
  return app
}
