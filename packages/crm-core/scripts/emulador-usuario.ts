/**
 * SÓ PARA O EMULADOR: cria (ou atualiza) um usuário de login no emulador do Firebase Auth e o documento
 * users/{uid} com os papéis por empresa — para testar as telas localmente e nos testes ponta a ponta.
 * Recusa rodar fora do modo emulador (projeto "demo-*"). Nunca toca em projeto real.
 *
 * Uso (de apps/api ou apps/crm-universal-api, com o emulador rodando):
 *   tsx ../../packages/crm-core/scripts/emulador-usuario.ts --email=maria@teste.invalid --senha=senha-teste \
 *       [--uid=uid-fixo] [--nome="Maria Teste"] [--papeis=gl12-studios:admin,surgilar:gestor]
 */
import { initFirebaseFromEnv, isRole, rolesWrite } from '../src/index.js'

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, ...v] = a.replace(/^--/, '').split('=')
  return [k, v.join('=')]
}))

const fb = initFirebaseFromEnv()
if (!fb.ok || fb.mode !== 'emulator') {
  console.error(`Recusado: este script só roda no EMULADOR (projeto demo-*). ${fb.ok ? '' : fb.reason}`)
  process.exit(1)
}
if (!args.email || !args.senha || args.senha.length < 6) {
  console.error('Uso: --email=... --senha=(6+ caracteres) [--uid=...] [--nome=...] [--papeis=empresa:papel,...]')
  process.exit(1)
}
const roles: Record<string, 'admin' | 'gestor' | 'atendente'> = {}
for (const pair of (args.papeis ?? '').split(',').filter(Boolean)) {
  const [companyId, role] = pair.split(':')
  if (!companyId || !isRole(role)) {
    console.error(`Papel inválido em "${pair}" (use empresa:admin|gestor|atendente).`)
    process.exit(1)
  }
  roles[companyId] = role
}

const email = args.email.toLowerCase()
const existing = await fb.auth.getUserByEmail(email).catch(() => null)
const user = existing
  ? await fb.auth.updateUser(existing.uid, { password: args.senha, emailVerified: true, ...(args.nome ? { displayName: args.nome } : {}) })
  : await fb.auth.createUser({ ...(args.uid ? { uid: args.uid } : {}), email, password: args.senha, emailVerified: true, ...(args.nome ? { displayName: args.nome } : {}) })
const at = new Date().toISOString()
await fb.db.collection('users').doc(user.uid).set({
  email,
  ...(args.nome ? { displayName: args.nome } : {}),
  ...rolesWrite(roles),
  companyJoinedAt: Object.fromEntries(Object.keys(roles).map((c) => [c, at])),
}, { merge: true })
console.log(`Usuário de emulador ${existing ? 'atualizado' : 'criado'}: uid=${user.uid} e-mail=${email} papéis=${JSON.stringify(roles)}`)
