// Repositório escopado por empresa — roda no EMULADOR do Firestore (sem credencial real).
import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { crmRepo, maskForAudit } from './repo.js'
import { db, installIndexGuard, wipeEmulator } from './test/helpers.js'
import { CrmError, type Actor, type Role } from './types.js'

installIndexGuard()
const mk = (uid: string, companyId: string, role: Role): Actor => ({ uid, companyId, role })
const adminA = mk('adminA', 'empresa-a', 'admin')
const adminB = mk('adminB', 'empresa-b', 'admin')
const gestorA = mk('gestorA', 'empresa-a', 'gestor')
const atendA = mk('atendA', 'empresa-a', 'atendente')
const status = (n: number) => (e: unknown) => e instanceof CrmError && e.status === n

before(wipeEmulator)

test('create grava o companyId do ator e ignora o que o cliente mandar', async () => {
  const c = await crmRepo(db, adminA).create('crm_contacts', { name: 'Fulano (teste)', companyId: 'empresa-b', createdBy: 'outro' })
  assert.equal(c.companyId, 'empresa-a')
  assert.equal(c.createdBy, 'adminA')
  assert.equal((await db.collection('crm_contacts').doc(c.id).get()).data()?.companyId, 'empresa-a')
})

test('empresa B não lê, não edita e não apaga documento da empresa A (404, sem revelar)', async () => {
  const c = await crmRepo(db, adminA).create('crm_contacts', { name: 'Só da A' })
  const b = crmRepo(db, adminB)
  await assert.rejects(b.get('crm_contacts', c.id), status(404))
  await assert.rejects(b.update('crm_contacts', c.id, { name: 'invadido' }), status(404))
  await assert.rejects(b.remove('crm_contacts', c.id), status(404))
  assert.equal((await db.collection('crm_contacts').doc(c.id).get()).data()?.name, 'Só da A')
})

test('list, query e count devolvem só a empresa do ator', async () => {
  await crmRepo(db, adminB).create('crm_contacts', { name: 'Só da B' })
  const lista = await crmRepo(db, adminA).list('crm_contacts')
  assert.ok(lista.length > 0)
  assert.ok(lista.every((d) => d.companyId === 'empresa-a'))
  assert.equal(await crmRepo(db, adminB).count('crm_contacts'), 1)
})

test('papéis: atendente e gestor não apagam; coleção inválida e crm_audit são recusadas', async () => {
  const c = await crmRepo(db, adminA).create('crm_contacts', { name: 'Apagável' })
  await assert.rejects(crmRepo(db, atendA).remove('crm_contacts', c.id), status(403))
  await assert.rejects(crmRepo(db, gestorA).remove('crm_contacts', c.id), status(403))
  await assert.rejects(crmRepo(db, adminA).create('users', { x: 1 }), status(400))
  await assert.rejects(crmRepo(db, adminA).create('crm_audit', { x: 1 }), status(400))
  await assert.rejects(crmRepo(db, adminA).update('crm_audit', 'x', { x: 1 }), status(400))
  await crmRepo(db, adminA).remove('crm_contacts', c.id) // admin pode
})

test('auditoria: create/update/delete registram quem, quando, antes e depois', async () => {
  const t = new Date('2026-12-17T10:00:00Z')
  const r = crmRepo(db, adminA, () => t)
  const c = await r.create('crm_contacts', { name: 'Audit', stage: 'novo' })
  await r.update('crm_contacts', c.id, { stage: 'proposta' })
  await r.remove('crm_contacts', c.id)
  const log = (await r.listAudit({ limit: 200 })).items.filter((e) => e.docId === c.id)
  assert.deepEqual(log.map((e) => e.action).sort(), ['create', 'delete', 'update'])
  const up = log.find((e) => e.action === 'update')!
  assert.equal(up.actorUid, 'adminA')
  assert.equal(up.at, t.toISOString())
  assert.equal(up.before?.stage, 'novo')
  assert.equal(up.after?.stage, 'proposta')
  assert.equal(up.companyId, 'empresa-a')
})

test('auditoria: só admin lê e só da própria empresa; ação negada não deixa rastro', async () => {
  await assert.rejects(crmRepo(db, gestorA).listAudit(), status(403))
  const antes = (await db.collection('crm_audit').get()).size
  await assert.rejects(crmRepo(db, atendA).remove('crm_contacts', 'qualquer'), status(403))
  assert.equal((await db.collection('crm_audit').get()).size, antes)
  assert.ok((await crmRepo(db, adminB).listAudit({ limit: 200 })).items.every((e) => e.companyId === 'empresa-b'))
})

test('campos protegidos não são alterados por update do cliente', async () => {
  const c = await crmRepo(db, adminA).create('crm_contacts', { name: 'Protegido' })
  const u = await crmRepo(db, adminA).update('crm_contacts', c.id, { companyId: 'empresa-b', createdBy: 'x', name: 'Novo' })
  assert.equal(u.companyId, 'empresa-a')
  assert.equal(u.createdBy, 'adminA')
  assert.equal(u.name, 'Novo')
})

test('concorrência: atualizar com uma leitura antiga → 409 (não sobrescreve a mudança de outra pessoa)', async () => {
  const r = crmRepo(db, adminA)
  const c = await r.create('crm_contacts', { name: 'Concorrente' })
  const stale = await r.load('crm_contacts', c.id)
  await new Promise((res) => setTimeout(res, 5))
  await r.update('crm_contacts', c.id, { city: 'primeira' })
  const w = r.writer()
  w.update('crm_contacts', stale, { city: 'segunda' })
  await assert.rejects(w.commit(), status(409))
  assert.equal((await db.collection('crm_contacts').doc(c.id).get()).data()?.city, 'primeira')
})

test('auditoria mascara dados pessoais, inclusive aninhados (consent.text) e o motivo da perda', () => {
  const c = maskForAudit('crm_contacts', { name: 'Fulano Teste', email: '', consent: { given: true, text: 'Aceite do Fulano', at: '2026-12-17T00:00:00.000Z' }, channel: 'site' })!
  assert.deepEqual(c, { name: '[dado pessoal]', email: '', consent: { given: true, text: '[dado pessoal]', at: '2026-12-17T00:00:00.000Z' }, channel: 'site' })
  assert.deepEqual(maskForAudit('crm_contacts', { 'consent.text': 'achatado' }), { 'consent.text': '[dado pessoal]' })
  assert.deepEqual(maskForAudit('crm_contacts', { consent: null }), { consent: null })
  assert.deepEqual(maskForAudit('crm_deals', { lostReason: 'Achou caro', status: 'lost' }), { lostReason: '[dado pessoal]', status: 'lost' })
  assert.deepEqual(maskForAudit('crm_invites', { code: 'abc', email: 'x@teste.invalid' }), { code: '[segredo]', email: '[dado pessoal]' })
})
