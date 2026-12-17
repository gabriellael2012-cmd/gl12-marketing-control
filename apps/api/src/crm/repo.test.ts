// Testes de isolamento entre empresas — rodam no EMULADOR do Firestore (sem credencial real).
import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { getApps, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { crmRepo } from './repo.js'
import { CrmError } from './types.js'

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Rode com o emulador: npm test (nunca contra o Firestore real).')
if (getApps().length === 0) initializeApp({ projectId: 'demo-gl12' })
const db = getFirestore()

const mk = (uid: string, companyIds: string[], role: string) => ({ uid, email: null, companyIds, role })
const adminA = mk('adminA', ['empresa-a'], 'admin')
const adminB = mk('adminB', ['empresa-b'], 'admin')
const gestorA = mk('gestorA', ['empresa-a'], 'gestor')
const atendA = mk('atendA', ['empresa-a'], 'atendente')
const status = (n: number) => (e: unknown) => e instanceof CrmError && e.status === n

before(async () => {
  for (const c of ['crm_contacts', 'crm_audit']) for (const d of (await db.collection(c).get()).docs) await d.ref.delete()
})

test('create grava o companyId do usuário e ignora o que o cliente mandar', async () => {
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

test('list devolve só a empresa do usuário', async () => {
  await crmRepo(db, adminB).create('crm_contacts', { name: 'Só da B' })
  const lista = await crmRepo(db, adminA).list('crm_contacts')
  assert.ok(lista.length > 0)
  assert.ok(lista.every((d) => d.companyId === 'empresa-a'))
})

test('empresa pedida que não é do usuário → 403', async () => {
  assert.throws(() => crmRepo(db, adminA, 'empresa-b'), status(403))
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
  const r = crmRepo(db, adminA, undefined, () => t)
  const c = await r.create('crm_contacts', { name: 'Audit', stage: 'novo' })
  await r.update('crm_contacts', c.id, { stage: 'proposta' })
  await r.remove('crm_contacts', c.id)
  const log = (await r.listAudit(500)).filter((e) => e.docId === c.id)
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
  assert.ok((await crmRepo(db, adminB).listAudit(500)).every((e) => e.companyId === 'empresa-b'))
})

test('campos protegidos não são alterados por update do cliente', async () => {
  const c = await crmRepo(db, adminA).create('crm_contacts', { name: 'Protegido' })
  const u = await crmRepo(db, adminA).update('crm_contacts', c.id, { companyId: 'empresa-b', createdBy: 'x', name: 'Novo' })
  assert.equal(u.companyId, 'empresa-a')
  assert.equal(u.createdBy, 'adminA')
  assert.equal(u.name, 'Novo')
})
