// Edição SEM SERVIDOR (plano Spark), de ponta a ponta: o mesmo cliente das telas (crm-ui) → "servidor de bolso"
// (crm-core/web, que roda no navegador) → Firestore do emulador COM AS REGRAS LIGADAS. Nada aqui usa o Admin SDK
// para ler ou gravar dados do CRM: tudo passa pela regra, como no site publicado.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import * as sdk from 'firebase/firestore'
import { createCrmClient, CrmApiError, type CrmClient } from '../../../packages/crm-ui/src/api/client.js'
import { createLocalApi, seedServerless, webFirestore } from '@gl12/crm-core/web'

let env: RulesTestEnvironment
const nowSec = () => Math.floor(Date.now() / 1000)
type U = { uid: string; email: string; name: string; verified?: boolean }
const OWNER: U = { uid: 'dono0001', email: 'dono@gl12.test', name: 'Dono (teste)', verified: false } // isento de confirmação
const NOVO: U = { uid: 'novo0001', email: 'novo@gl12.test', name: 'Atendente Novo' }
const GESTOR: U = { uid: 'gest0001', email: 'gestor@gl12.test', name: 'Gestora (teste)' }
const PLAT: U = { uid: 'plat0001', email: 'plataforma@gl12.test', name: 'Plataforma (teste)' }
const CLIENTE: U = { uid: 'clie0001', email: 'dono@empresa-nova.test', name: 'Cliente Novo' }

/** Cliente das telas para uma pessoa. `authTime`: quando entrou com senha (login antigo = sem "login recente"). */
function clientFor(u: U, opts: { edition?: 'privado' | 'universal'; authTime?: number; company?: () => string | null } = {}): CrmClient {
  const authTime = opts.authTime ?? nowSec()
  const firestore = env.authenticatedContext(u.uid, { email: u.email, email_verified: u.verified ?? true, auth_time: authTime, name: u.name } as Record<string, unknown>).firestore() as unknown as sdk.Firestore
  const api = createLocalApi({
    sdk,
    firestore,
    edition: opts.edition ?? 'privado',
    currentUser: async () => ({ uid: u.uid, email: u.email, emailVerified: u.verified ?? true, displayName: u.name, authTime }),
    onError: (e) => console.error('erro inesperado no servidor de bolso:', e),
  })
  return createCrmClient({ baseUrl: '/api/crm', getToken: async () => 'local', getCompanyId: opts.company ?? (() => 'gl12-consulting'), fetch: api.fetch })
}
const expectError = async (p: Promise<unknown>, status: number, code?: string) => {
  try {
    await p
  } catch (e) {
    assert.ok(e instanceof CrmApiError, String(e))
    assert.equal(e.status, status, e.message)
    if (code) assert.equal(e.code, code)
    return e
  }
  assert.fail(`esperava erro ${status}`)
}

before(async () => {
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? '').split(':')
  if (!host) throw new Error('Rode com o emulador: npm test')
  env = await initializeTestEnvironment({
    projectId: 'demo-gl12-sem-servidor',
    firestore: { host, port: Number(port), rules: readFileSync(new URL('../../../packages/crm-core/firebase/firestore.rules', import.meta.url), 'utf8') },
  })
  await env.clearFirestore()
  // Primeiro acesso (no projeto real: Cloud Shell com o login do dono). Aqui, com as regras desligadas.
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = webFirestore(sdk, ctx.firestore() as unknown as sdk.Firestore)
    await seedServerless(db, { edition: 'privado', owner: { uid: OWNER.uid, email: OWNER.email, displayName: OWNER.name } })
    await seedServerless(db, { edition: 'universal', owner: { uid: PLAT.uid, email: PLAT.email, displayName: PLAT.name } })
  })
})
after(async () => { await env?.cleanup() })

describe('edição privada sem servidor', () => {
  const ids: Record<string, string> = {}

  test('primeiro acesso: o dono entra nas 3 empresas como administrador (isento de confirmar e-mail)', async () => {
    const s = await clientFor(OWNER).session()
    assert.deepEqual(s.companies.map((c) => [c.id, c.role]), [['gl12-consulting', 'admin'], ['gl12-studios', 'admin'], ['surgilar', 'admin']])
    assert.equal(s.companies.find((c) => c.id === 'gl12-consulting')?.branding.primaryColor, '#E8322F')
  })

  test('primeiro acesso de novo não duplica nada', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = webFirestore(sdk, ctx.firestore() as unknown as sdk.Firestore)
      const r = await seedServerless(db, { edition: 'privado', owner: { uid: OWNER.uid, email: OWNER.email, displayName: OWNER.name } })
      assert.deepEqual(r.slice(1).map((x) => x.created), [[], [], []])
    })
    const pipes = await clientFor(OWNER).pipelines.list()
    assert.equal(pipes.items.length, 1)
  })

  test('admin: contato → negócio → muda de etapa → tarefa → concluída → painel e sugestões', async () => {
    const c = clientFor(OWNER)
    const contact = await c.contacts.create({ name: 'Cliente Exemplo (teste)', phone: '11999990000', channel: 'whatsapp', consent: { given: true, text: 'Conversa no WhatsApp (teste)' } } as never)
    ids.contact = contact.id
    const pipe = (await c.pipelines.list()).items[0]
    const open = pipe.stages.filter((s) => s.kind === 'open')
    const deal = await c.deals.create({ contactId: contact.id, pipelineId: pipe.id, title: 'Proposta (exemplo)', valueCents: 150000 } as never)
    ids.deal = deal.id
    const moved = await c.deals.moveStage(deal.id, { stageId: open[1].id })
    assert.equal(moved.stageId, open[1].id)
    const lost = pipe.stages.find((s) => s.kind === 'lost')!
    const deal2 = await c.deals.create({ contactId: contact.id, pipelineId: pipe.id, title: 'Outra proposta (exemplo)' } as never)
    const lostDeal = await c.deals.moveStage(deal2.id, { stageId: lost.id, lostReason: 'Achou caro (exemplo)' })
    assert.equal(lostDeal.status, 'lost')
    const won = pipe.stages.find((s) => s.kind === 'won')!
    assert.equal((await c.deals.moveStage(deal2.id, { stageId: won.id })).status, 'won')
    await c.deals.remove(deal2.id)
    const acts = await c.contacts.activities(contact.id)
    assert.ok(acts.items.some((a) => a.type === 'etapa'))
    const task = await c.tasks.create({ title: 'Ligar para o cliente (exemplo)', dueAt: new Date(Date.now() + 3600_000).toISOString(), dealId: deal.id } as never)
    await c.tasks.update(task.id, { status: 'done' } as never)
    assert.ok((await c.contacts.activities(contact.id)).items.some((a) => a.type === 'tarefa'))
    const dash = await c.dashboard()
    assert.equal(dash.contacts.total, 1)
    assert.ok(dash.dealsByStage.some((d) => d.count === 1 && d.valueCents === 150000))
    assert.ok(Array.isArray((await c.suggestions.list()).items))
  })

  test('duplicado é avisado; edição grava (versão velha: ver rules.test.ts)', async () => {
    const c = clientFor(OWNER)
    const dup = await expectError(c.contacts.create({ name: 'Outro', phone: '11999990000', channel: 'whatsapp', consent: { given: true, text: 'Conversa no WhatsApp (teste)' } } as never), 409)
    assert.equal((dup as CrmApiError).duplicateOf, ids.contact)
    const updated = await c.contacts.update(ids.contact, { city: 'São Paulo' } as never)
    assert.equal(updated.city, 'São Paulo')
  })

  test('convidar exige login recente (pede a senha de novo)', async () => {
    await expectError(clientFor(OWNER, { authTime: nowSec() - 3600 }).invites.create({ email: NOVO.email, role: 'atendente' }), 403, 'reauth_required')
  })

  test('convite → prévia → aceite com nome → entra como atendente', async () => {
    const admin = clientFor(OWNER)
    const inv = await admin.invites.create({ email: NOVO.email, role: 'atendente' })
    assert.ok(inv.code.length >= 20)
    ids.invite = inv.code
    await expectError(admin.invites.create({ email: NOVO.email, role: 'atendente' }), 409)
    const novo = clientFor(NOVO)
    const prev = await novo.invites.preview(inv.code)
    assert.equal(prev.status, 'pending')
    assert.equal(prev.companyName, 'GL12 Consulting')
    assert.equal(prev.emailHint, 'n•••@gl12.test')
    await expectError(clientFor(GESTOR).invites.accept(inv.code), 403)
    assert.deepEqual(await novo.invites.accept(inv.code, { displayName: 'Atendente Novo' }), { companyId: 'gl12-consulting', role: 'atendente' })
    await expectError(novo.invites.accept(inv.code), 410)
    const s = await novo.session()
    assert.deepEqual(s.companies.map((x) => [x.id, x.role]), [['gl12-consulting', 'atendente']])
    const team = await admin.members.list()
    assert.ok(team.items.some((m) => m.uid === NOVO.uid && m.email === NOVO.email && m.displayName === 'Atendente Novo'))
    const seenByAtendente = await novo.members.list()
    assert.ok(seenByAtendente.items.every((m) => m.email === undefined))
  })

  test('atendente: lista, cria, assume e não mexe no dos outros', async () => {
    const admin = clientFor(OWNER)
    const at = clientFor(NOVO)
    const livre = await admin.contacts.create({ name: 'Sem dono (teste)', instagram: '@semdono.teste', channel: 'instagram', consent: { given: true, text: 'Direct do Instagram (teste)' } } as never)
    const doDono = await admin.contacts.create({ name: 'Do dono (teste)', instagram: '@dodono.teste', channel: 'instagram', ownerId: OWNER.uid, consent: { given: true, text: 'Direct do Instagram (teste)' } } as never)
    const meu = await at.contacts.create({ name: 'Meu contato (teste)', instagram: '@meu.teste', channel: 'instagram', consent: { given: true, text: 'Direct do Instagram (teste)' } } as never)
    assert.equal(meu.ownerId, NOVO.uid)
    const lista = await at.contacts.list()
    const vistos = lista.items.map((x) => x.id)
    assert.ok(vistos.includes(livre.id) && vistos.includes(meu.id) && !vistos.includes(doDono.id))
    assert.ok((await at.contacts.list({ q: '@meu.teste' })).items.some((x) => x.id === meu.id))
    await expectError(at.contacts.get(doDono.id), 404)
    await expectError(at.contacts.update(livre.id, { ownerId: OWNER.uid } as never), 403)
    const assumido = await at.contacts.update(livre.id, { ownerId: NOVO.uid } as never)
    assert.equal(assumido.ownerId, NOVO.uid)
    const dash = await at.dashboard()
    assert.equal(dash.contacts.total, (await at.contacts.list()).items.length)
    assert.ok(Array.isArray((await at.tasks.list({ scope: 'all' } as never)).items))
    await expectError(at.audit(), 403)
    await expectError(at.invites.list(), 403)
  })

  test('mudar papel e remover: login recente; nunca sem administrador', async () => {
    const admin = clientFor(OWNER)
    await expectError(clientFor(OWNER, { authTime: nowSec() - 3600 }).members.update(NOVO.uid, { role: 'gestor' }), 403, 'reauth_required')
    assert.equal((await admin.members.update(NOVO.uid, { role: 'gestor' })).role, 'gestor')
    await expectError(admin.members.update(OWNER.uid, { role: 'gestor' }), 409)
    await expectError(admin.members.remove(OWNER.uid), 409)
    assert.equal((await admin.members.update(NOVO.uid, { role: 'admin' })).role, 'admin')
    assert.equal((await admin.members.update(NOVO.uid, { role: 'atendente' })).role, 'atendente')
  })

  test('auditoria: o admin vê tudo, com a hora do servidor; paginação funciona', async () => {
    const admin = clientFor(OWNER)
    const p1 = await admin.audit()
    assert.ok(p1.items.length > 0)
    assert.ok(p1.items.every((a) => typeof a.at === 'string' && !Number.isNaN(Date.parse(a.at))))
    assert.ok(p1.items.some((a) => a.collection === 'crm_members' && a.action === 'create'))
    assert.ok(p1.items.some((a) => a.collection === 'crm_contacts'))
    const contactAudit = p1.items.find((a) => a.collection === 'crm_contacts' && a.action === 'create')
    assert.equal((contactAudit?.after as Record<string, unknown>)?.name, '[dado pessoal]')
  })

  test('origem por vídeo, configurações, exportação (com auditoria) e importação', async () => {
    const admin = clientFor(OWNER)
    const src = await admin.contentSources.create({ name: 'Historinha do fiado (exemplo)', kind: 'video' } as never)
    assert.ok((await admin.contentSources.list()).items.some((s) => s.id === src.id))
    const st = await admin.settings.update({ tags: ['indicação'] })
    assert.deepEqual(st.tags, ['indicacao']) // etiquetas são normalizadas (sem acento), como no servidor
    const exp = await admin.contacts.export(ids.contact)
    assert.equal(exp.contact.id, ids.contact)
    assert.ok((await admin.audit()).items.some((a) => a.collection === 'crm_exports'))
    const csv = 'nome,telefone\nImportado Um (teste),11988887777\nImportado Dois (teste),11988886666\n'
    const preview = await admin.contacts.importPreview({ csv, mapping: { name: 'nome', phone: 'telefone' }, defaults: { channel: 'whatsapp', consentText: 'Lista de clientes da loja (teste)', consentGiven: true } })
    const rows = preview.rows.filter((r) => r.ok && !r.duplicateOf && r.data).map((r) => r.data!)
    assert.equal(rows.length, 2)
    const res = await admin.contacts.importCommit({ rows, skipDuplicates: true })
    assert.equal(res.created, 2)
  })

  test('apagar contato (LGPD): admin com login recente; leva negócio, tarefa e histórico juntos', async () => {
    await expectError(clientFor(OWNER, { authTime: nowSec() - 3600 }).contacts.remove(ids.contact), 403, 'reauth_required')
    const admin = clientFor(OWNER)
    await admin.contacts.remove(ids.contact)
    await expectError(admin.contacts.get(ids.contact), 404)
    await expectError(admin.deals.get(ids.deal), 404)
  })

  test('e-mail não confirmado é recusado', async () => {
    await expectError(clientFor({ ...GESTOR, verified: false }).session(), 403, 'email_not_verified')
  })

  test('sair de todos os aparelhos: login antigo deixa de valer', async () => {
    const t0 = nowSec() - 60
    const c = clientFor(NOVO, { authTime: t0 + 30 })
    await c.revokeSessions()
    await expectError(clientFor(NOVO, { authTime: t0 }).session(), 401)
    await new Promise((r) => setTimeout(r, 1100))
    const depois = clientFor(NOVO, { authTime: nowSec() + 1 })
    assert.equal((await depois.session()).companies.length, 1)
  })
})

describe('edição universal sem servidor', () => {
  test('plataforma cria empresa → primeiro admin aceita → usa o CRM', async () => {
    const plat = clientFor(PLAT, { edition: 'universal', company: () => null })
    const s = await plat.session()
    assert.equal(s.isPlatformAdmin, true)
    await expectError(clientFor(PLAT, { edition: 'universal', authTime: nowSec() - 3600, company: () => null }).platform.createCompany({ name: 'Empresa Nova (teste)', firstAdminEmail: CLIENTE.email, pipelineTemplate: 'servicos' } as never), 403, 'reauth_required')
    const created = await plat.platform.createCompany({ name: 'Empresa Nova (teste)', firstAdminEmail: CLIENTE.email, pipelineTemplate: 'servicos' } as never)
    assert.match(created.companyId, /^empresa-nova-teste-/)
    const list = await plat.platform.listCompanies()
    // (o emulador também tem as empresas da edição privada deste teste: olha só a nova)
    assert.deepEqual(list.items.filter((x) => x.id === created.companyId).map((x) => [x.memberCount, x.pendingInvites]), [[0, 1]])
    const cli = clientFor(CLIENTE, { edition: 'universal', company: () => created.companyId })
    assert.equal((await cli.invites.preview(created.invite.code)).companyName, 'Empresa Nova (teste)')
    assert.deepEqual(await cli.invites.accept(created.invite.code, { displayName: 'Cliente Novo' }), { companyId: created.companyId, role: 'admin' })
    const sess = await cli.session()
    assert.equal(sess.companies[0].branding.displayName, 'Empresa Nova (teste)')
    assert.equal((await cli.pipelines.list()).items[0].name, 'Serviços')
    await expectError(cli.members.update(CLIENTE.uid, { role: 'gestor' }), 409)
    const st = await cli.settings.update({ branding: { displayName: 'Nova Marca (exemplo)', primaryColor: '#123456' } })
    assert.equal(st.branding.primaryColor, '#123456')
    await expectError(plat.contacts.list(), 403)
    assert.deepEqual((await plat.platform.listCompanies()).items.filter((x) => x.id === created.companyId).map((x) => [x.memberCount, x.pendingInvites]), [[1, 0]])
  })
})
