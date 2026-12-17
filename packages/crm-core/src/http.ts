import type { Express, NextFunction, Request, Response } from 'express'
import { logError } from './log.js'
import { CrmError } from './types.js'

/** Origens liberadas por padrão em desenvolvimento (Vite: 5173/5174; preview: 4173/4174). */
export const DEV_ORIGINS = ['5173', '5174', '4173', '4174'].flatMap((p) => [`http://localhost:${p}`, `http://127.0.0.1:${p}`])

/**
 * Lista de origens do CORS a partir de `CORS_ORIGINS` (separadas por vírgula). Sem a variável: só localhost em
 * desenvolvimento e NENHUMA em produção. `*` é recusado (sem CORS aberto).
 */
export function parseOrigins(value: string | undefined, nodeEnv: string | undefined): string[] {
  if (value === undefined || value.trim() === '') return nodeEnv === 'production' ? [] : [...DEV_ORIGINS]
  const list = value.split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean)
  for (const o of list) {
    if (o === '*' || !/^https?:\/\/[^/\s*]+$/.test(o)) throw new Error(`CORS_ORIGINS inválido: "${o}" (use origens completas, ex.: https://crm.exemplo.com).`)
  }
  return list
}

export function cors(origins: readonly string[]) {
  const allowed = new Set(origins)
  return (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin
    res.vary('Origin')
    if (typeof origin === 'string' && allowed.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin)
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, X-Company-Id, X-Firebase-AppCheck')
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
      res.setHeader('Access-Control-Expose-Headers', 'Retry-After')
      res.setHeader('Access-Control-Max-Age', '600')
    }
    if (req.method === 'OPTIONS') { res.status(204).end(); return }
    next()
  }
}

/** Cabeçalhos de segurança básicos para uma API JSON (sem dependência nova). */
export function securityHeaders(opts: { production: boolean }) {
  return (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'DENY')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'")
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()')
    res.setHeader('Cross-Origin-Resource-Policy', 'same-site')
    res.setHeader('Cache-Control', 'no-store')
    if (opts.production) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
    next()
  }
}

/** Endurecimento comum aos dois servidores: sem x-powered-by, cabeçalhos de segurança e CORS por lista. */
export function applyHttpHardening(app: Express, opts: { corsOrigins: readonly string[]; production: boolean; trustProxy?: boolean }) {
  app.disable('x-powered-by')
  if (opts.trustProxy) app.set('trust proxy', 1) // atrás de 1 proxy (ex.: Cloud Run) para req.ip correto
  app.use(securityHeaders({ production: opts.production }))
  app.use(cors(opts.corsOrigins))
}

/**
 * Limite de requisições simples, em memória, por chave e janela fixa. Vale por instância do servidor
 * (com várias instâncias, cada uma conta separado — ver docs/CRM_BACKEND.md).
 */
export function rateLimiter(opts: { windowMs: number; max: number; key: (req: Request) => string | undefined; now?: () => number }) {
  const hits = new Map<string, { count: number; resetAt: number }>()
  const now = opts.now ?? Date.now
  return (req: Request, res: Response, next: NextFunction) => {
    const k = opts.key(req)
    if (!k) { next(); return }
    const t = now()
    if (hits.size > 10_000) for (const [key, v] of hits) if (v.resetAt <= t) hits.delete(key)
    let h = hits.get(k)
    if (!h || h.resetAt <= t) { h = { count: 0, resetAt: t + opts.windowMs }; hits.set(k, h) }
    h.count++
    if (h.count > opts.max) {
      res.setHeader('Retry-After', String(Math.ceil((h.resetAt - t) / 1000)))
      res.status(429).json({ error: 'Muitas requisições em pouco tempo. Aguarde um instante e tente de novo.' })
      return
    }
    next()
  }
}

/** Erros: status + `{ error }` em português; detalhes internos só no log do servidor. */
export function crmErrorHandler(err: unknown, _req: Request, res: Response, next: NextFunction) {
  void next
  if (err instanceof CrmError) { res.status(err.status).json({ error: err.message, ...err.extra }); return }
  const e = err as { type?: string; status?: number }
  if (e?.type === 'entity.too.large' || e?.status === 413) { res.status(413).json({ error: 'Corpo da requisição grande demais.' }); return }
  if (err instanceof SyntaxError || e?.type === 'entity.parse.failed') { res.status(400).json({ error: 'JSON inválido.' }); return }
  if (e?.type === 'encoding.unsupported' || e?.type === 'charset.unsupported') { res.status(415).json({ error: 'Formato não suportado (use JSON UTF-8).' }); return }
  logError('erro não tratado', err)
  res.status(500).json({ error: 'Erro interno.' })
}

/**
 * Firebase App Check (OPCIONAL, desligado por padrão; env APP_CHECK_ENFORCE=true). Exige o cabeçalho
 * `X-Firebase-AppCheck` válido em toda requisição da API: só o app web registrado no projeto consegue chamar.
 * `verify` = `getAppCheck(app).verifyToken`. Falta/token inválido → 401 `code: 'app_check_required'`.
 */
export function appCheckGuard(verify: (token: string) => Promise<unknown>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers['x-firebase-appcheck']
    if (typeof token !== 'string' || !token || token.length > 4096) {
      res.status(401).json({ error: 'Aplicativo não verificado.', code: 'app_check_required' })
      return
    }
    try {
      await verify(token)
    } catch {
      res.status(401).json({ error: 'Aplicativo não verificado.', code: 'app_check_required' })
      return
    }
    next()
  }
}
