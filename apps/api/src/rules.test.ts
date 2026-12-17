// Testa as regras do Firestore do CRM (arquivo único das duas edições, em packages/crm-core/firebase): nenhum cliente acessa nada direto.
import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { assertFails, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc } from 'firebase/firestore'

let env: RulesTestEnvironment
before(async () => {
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? '').split(':')
  if (!host) throw new Error('Rode com o emulador: npm test')
  env = await initializeTestEnvironment({
    projectId: 'demo-gl12-rules',
    firestore: { host, port: Number(port), rules: readFileSync(new URL('../../../packages/crm-core/firebase/firestore.rules', import.meta.url), 'utf8') },
  })
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'crm_contacts/c1'), { companyId: 'empresa-a', name: 'x' })
    await setDoc(doc(ctx.firestore(), 'crm_audit/a1'), { companyId: 'empresa-a' })
  })
})
after(async () => { await env?.cleanup() })

for (const [nome, ctx] of [['anônimo', () => env.unauthenticatedContext()], ['logado da mesma empresa', () => env.authenticatedContext('u1', { companyId: 'empresa-a' })]] as const) {
  for (const col of ['crm_contacts/c1', 'crm_audit/a1', 'crm_deals/d1', 'users/u1']) {
    test(`${nome} não lê nem grava ${col}`, async () => {
      const db = ctx().firestore()
      await assertFails(getDoc(doc(db, col)))
      await assertFails(setDoc(doc(db, col), { companyId: 'empresa-a' }))
    })
  }
}
