import assert from 'node:assert/strict'
import { test } from 'node:test'
import { can, resolveCompany } from './permissions.js'
import { CrmError } from './types.js'

const user = (companyIds: string[], role = 'admin') => ({ uid: 'u1', email: null, companyIds, role })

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
})
test('empresa: usa a única do usuário; empresa pedida precisa ser dele', () => {
  assert.equal(resolveCompany(user(['a'])), 'a')
  assert.equal(resolveCompany(user(['a', 'b']), 'b'), 'b')
  assert.throws(() => resolveCompany(user(['a']), 'b'), (e) => e instanceof CrmError && e.status === 403)
  assert.throws(() => resolveCompany(user(['a', 'b'])), (e) => e instanceof CrmError && e.status === 400)
  assert.throws(() => resolveCompany(user([]), 'a'), (e) => e instanceof CrmError && e.status === 403)
})
