import { Router, type NextFunction, type Request, type Response } from 'express'
import type { Firestore } from 'firebase-admin/firestore'
import { contactsService } from './contacts.js'
import { crmRepo } from './repo.js'
import { CrmError } from './types.js'
import { parseContentSource } from './validate.js'

/**
 * Rotas /api/crm. Pressupõe que `requireAuth` já rodou (req.user). A empresa vem do usuário;
 * o cabeçalho opcional `X-Company-Id` só é aceito se o usuário tiver acesso a ela (resolveCompany).
 */
export function crmRouter(db: Firestore) {
  const r = Router()
  const need = (req: Request) => { if (!req.user) throw new CrmError(403, 'Não autenticado.'); return req.user }
  const company = (req: Request) => (typeof req.headers['x-company-id'] === 'string' ? (req.headers['x-company-id'] as string) : undefined)
  const contacts = (req: Request) => contactsService(db, need(req), company(req))
  const repo = (req: Request) => crmRepo(db, need(req), company(req))
  const h = (fn: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next) }
  const qs = (v: unknown) => (typeof v === 'string' ? v : undefined)

  r.get('/contacts', h(async (req, res) => {
    const q = req.query
    res.json(await contacts(req).list({ q: qs(q.q), tag: qs(q.tag), ownerId: qs(q.ownerId), channel: qs(q.channel), contentSourceId: qs(q.contentSourceId), limit: q.limit ? Number(q.limit) || undefined : undefined, after: qs(q.after) }))
  }))
  r.post('/contacts', h(async (req, res) => { res.status(201).json(await contacts(req).create(req.body)) }))
  r.get('/contacts/:id', h(async (req, res) => { res.json(await contacts(req).get(String(req.params.id))) }))
  r.patch('/contacts/:id', h(async (req, res) => { res.json(await contacts(req).update(String(req.params.id), req.body)) }))
  r.delete('/contacts/:id', h(async (req, res) => { await contacts(req).erase(String(req.params.id)); res.status(204).end() }))
  r.get('/contacts/:id/activities', h(async (req, res) => { res.json({ items: await contacts(req).listActivities(String(req.params.id)) }) }))
  r.post('/contacts/:id/activities', h(async (req, res) => { res.status(201).json(await contacts(req).addActivity(String(req.params.id), req.body)) }))

  // Origem por vídeo/post: catálogo por empresa.
  r.get('/content-sources', h(async (req, res) => { res.json({ items: await repo(req).list('crm_content_sources', 200) }) }))
  r.post('/content-sources', h(async (req, res) => { res.status(201).json(await repo(req).create('crm_content_sources', parseContentSource(req.body))) }))
  r.patch('/content-sources/:id', h(async (req, res) => { res.json(await repo(req).update('crm_content_sources', String(req.params.id), parseContentSource({ ...(await repo(req).get('crm_content_sources', String(req.params.id))), ...req.body }))) }))

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  r.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof CrmError) { res.status(err.status).json({ error: err.message, ...err.extra }); return }
    if (err instanceof SyntaxError) { res.status(400).json({ error: 'JSON inválido.' }); return }
    console.error('Erro no CRM:', err) // detalhes só no log do servidor
    res.status(500).json({ error: 'Erro interno.' })
  })
  return r
}
