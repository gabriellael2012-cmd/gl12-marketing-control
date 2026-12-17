import express from 'express'
import { applyHttpHardening, createCrmRouter, createRequireAuth, crmErrorHandler, parseOrigins, parseUidList, type FirebaseFromEnv } from '@gl12/crm-core'

/**
 * App HTTP do CRM Universal (edição "universal", white-label, multiempresa). Usa um projeto Firebase PRÓPRIO
 * (nunca o mesmo do CRM Privado). Separado do `index.ts` (que só faz o `listen`) para ser testado.
 */
export function createApp(fb: FirebaseFromEnv, env: NodeJS.ProcessEnv = process.env) {
  const production = env.NODE_ENV === 'production'
  const app = express()
  applyHttpHardening(app, { corsOrigins: parseOrigins(env.CORS_ORIGINS, env.NODE_ENV), production, trustProxy: env.TRUST_PROXY === '1' })

  app.get('/health', (_req, res) => { res.json({ status: 'ok' }) })

  if (fb.ok) {
    app.use('/api/crm', createCrmRouter({
      db: fb.db,
      authenticate: createRequireAuth({ db: fb.db, verifyIdToken: (t) => fb.auth.verifyIdToken(t, true) }),
      edition: 'universal',
      // Quem pode criar empresas: uids do Firebase Auth, separados por vírgula (sem valor = ninguém).
      platformAdminUids: parseUidList(env.PLATFORM_ADMIN_UIDS),
      inviteRequiresVerifiedEmail: env.INVITE_REQUIRE_VERIFIED_EMAIL ? env.INVITE_REQUIRE_VERIFIED_EMAIL === 'true' : fb.mode !== 'emulator',
    }))
  } else {
    app.use('/api', (_req, res) => { res.status(503).json({ error: 'Autenticação não configurada no servidor.' }) })
  }

  app.use((_req, res) => { res.status(404).json({ error: 'Rota não encontrada.' }) })
  app.use(crmErrorHandler)
  return app
}
