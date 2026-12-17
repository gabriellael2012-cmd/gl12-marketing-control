import assert from 'node:assert/strict'
import { test } from 'node:test'
import { can, resolveActor, rolesFromUserDoc } from './permissions.js'
import { CrmError, type AuthenticatedUser, type Role } from './types.js'

const user = (companyRoles: Record<string, Role>): AuthenticatedUser => ({ uid: 'u1', email: null, emailVerified: false, displayName: null, companyRoles })
const status = (n: number) => (e: unknown) => e instanceof CrmError && e.status === n

test('papel desconhecido não pode nada', () => {
  assert.equal(can('hacker', 'crm_contacts', 'read'), false)
  assert.equal(can('', 'crm_contacts', 'read'), false)
})
test('só admin apaga e edita funis; atendente não edita catálogo de origens', () => {
  assert.equal(can('admin', 'crm_contacts', 'delete'), true)
  assert.equal(can('gestor', 'crm_contacts', 'delete'), false)
  assert.equal(can('atendente', 'crm_contacts', 'delete'), false)
  assert.equal(can('gestor', 'crm_pipelines', 'write'), false)
  assert.equal(can('admin', 'crm_pipelines', 'write'), true)
  assert.equal(can('atendente', 'crm_content_sources', 'write'), false)
  assert.equal(can('atendente', 'crm_contacts', 'write'), true)
  assert.equal(can('gestor', 'crm_settings', 'write'), false)
  assert.equal(can('gestor', 'crm_invites', 'read'), false)
})
test('empresa: usa a única do usuário; empresa pedida precisa ser dele; papel é o DAQUELA empresa', () => {
  assert.deepEqual(resolveActor(user({ a: 'admin' })), { uid: 'u1', companyId: 'a', role: 'admin' })
  const multi = user({ a: 'atendente', b: 'admin' })
  assert.equal(resolveActor(multi, 'b').role, 'admin')
  assert.equal(resolveActor(multi, 'a').role, 'atendente')
  assert.throws(() => resolveActor(user({ a: 'admin' }), 'b'), status(403))
  assert.throws(() => resolveActor(multi), status(400))
  assert.throws(() => resolveActor(user({}), 'a'), status(403))
  assert.throws(() => resolveActor(user({})), status(403))
  // filtro da edição (privado: só empresas fixas)
  assert.throws(() => resolveActor(user({ x: 'admin' }), 'x', (c) => c !== 'x'), status(403))
})
test('users/{uid}: formato novo (companyRoles) tem precedência; formato antigo (companyIds + role) é convertido', () => {
  assert.deepEqual(rolesFromUserDoc({ companyIds: ['a', 'b'], role: 'gestor' }), { a: 'gestor', b: 'gestor' })
  assert.deepEqual(rolesFromUserDoc({ companyRoles: { a: 'admin', b: 'atendente' }, companyIds: ['a', 'b', 'c'], role: 'admin' }), { a: 'admin', b: 'atendente' })
  assert.deepEqual(rolesFromUserDoc({ companyRoles: { a: 'dono', b: 'gestor' } }), { b: 'gestor' }) // papel inválido descartado
  assert.deepEqual(rolesFromUserDoc({ companyIds: ['a'], role: 'superuser' }), {})
  assert.deepEqual(rolesFromUserDoc(undefined), {})
})
