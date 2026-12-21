/**
 * SÓ PARA O EMULADOR — edição sem servidor (plano Spark). Recusa rodar fora do modo emulador (projeto "demo-*").
 *
 *   --empresas                       cria as 3 empresas da privada (configurações + funil aprovado), sem ninguém
 *   --email=... --senha=... [--uid=...] [--nome="..."] [--papeis=empresa:papel,...] [--plataforma]
 *                                    cria (ou atualiza) o login no emulador do Auth, o perfil users/{uid} e entra
 *                                    na equipe de cada empresa (crm_members); --plataforma = admin da plataforma
 */
import { addServerlessMember, initFirebaseFromEnv, isRole, seedServerless } from '../src/index.js'

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, ...v] = a.replace(/^--/, '').split('=')
  return [k, v.length ? v.join('=') : 'true']
}))

const fb = initFirebaseFromEnv()
if (!fb.ok || fb.mode !== 'emulator') {
  console.error(`Recusado: este script só roda no EMULADOR (projeto demo-*). ${fb.ok ? '' : fb.reason}`)
  process.exit(1)
}

if (args.empresas) {
  const r = await seedServerless(fb.db, { edition: 'privado' })
  console.log('Empresas (emulador, sem servidor):', JSON.stringify(r))
  process.exit(0)
}

if (!args.email || !args.senha || args.senha.length < 6) {
  console.error('Uso: --empresas | --email=... --senha=(6+) [--uid=...] [--nome=...] [--papeis=empresa:papel,...] [--plataforma]')
  process.exit(1)
}
const roles: Array<[string, 'admin' | 'gestor' | 'atendente']> = []
for (const pair of (args.papeis ?? '').split(',').filter(Boolean)) {
  const [companyId, role] = pair.split(':')
  if (!companyId || !isRole(role)) {
    console.error(`Papel inválido em "${pair}" (use empresa:admin|gestor|atendente).`)
    process.exit(1)
  }
  roles.push([companyId, role])
}
const email = args.email.toLowerCase()
const existing = await fb.auth.getUserByEmail(email).catch(() => null)
const user = existing
  ? await fb.auth.updateUser(existing.uid, { password: args.senha, emailVerified: true, ...(args.nome ? { displayName: args.nome } : {}) })
  : await fb.auth.createUser({ ...(args.uid ? { uid: args.uid } : {}), email, password: args.senha, emailVerified: true, ...(args.nome ? { displayName: args.nome } : {}) })
await fb.db.collection('users').doc(user.uid).set({
  createdAt: new Date().toISOString(),
  ...(args.nome ? { displayName: args.nome } : {}),
  ...(args.plataforma ? { platformAdmin: true } : {}),
}, { merge: true })
for (const [companyId, role] of roles) await addServerlessMember(fb.db, { companyId, uid: user.uid, email, displayName: args.nome ?? '', role })
console.log(`Usuário de emulador (sem servidor) ${existing ? 'atualizado' : 'criado'}: uid=${user.uid} e-mail=${email} papéis=${JSON.stringify(Object.fromEntries(roles))}${args.plataforma ? ' plataforma' : ''}`)
