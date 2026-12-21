/**
 * PRIMEIRO ACESSO do CRM sem servidor (plano Spark, grátis) num projeto REAL. Quem roda: o dono, no Cloud Shell,
 * com o próprio login Google (sem chave de conta de serviço). Normalmente é chamado por deploy/publicar-crm-gratis.sh.
 *
 *   FIREBASE_USE_ADC=1 FIREBASE_PROJECT_ID=<id> GOOGLE_CLOUD_QUOTA_PROJECT=<id> \
 *     npx tsx packages/crm-core/scripts/primeiro-acesso-sem-servidor.ts --edicao=privado --email=<seu e-mail> --nome="Seu nome"
 *
 * O que faz (pode rodar de novo sem estragar nada):
 *  - cria o seu login (e-mail) no Firebase Authentication, se ainda não existir — SEM senha;
 *  - grava o seu perfil (dono: dispensado da confirmação de e-mail; na universal, também admin da plataforma);
 *  - privado: cria as 3 empresas (GL12 Studios, GL12 Consulting, SurgiLar), as configurações, o funil aprovado e
 *    coloca você como administrador de cada uma;
 *  - mostra um link oficial do Firebase para VOCÊ definir a sua senha (uso único; não compartilhe).
 * Não cria clientes, contatos, negócios nem nenhum dado comercial.
 */
import { initFirebaseFromEnv, seedServerless } from '../src/index.js'

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, ...v] = a.replace(/^--/, '').split('=')
  return [k, v.length ? v.join('=') : 'true']
}))
const edition = args.edicao
const email = (args.email ?? '').trim().toLowerCase()
const nome = (args.nome ?? '').trim()
if ((edition !== 'privado' && edition !== 'universal') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !nome || nome.length > 80) {
  console.error('Uso: --edicao=privado|universal --email=<seu e-mail> --nome="Seu nome"')
  process.exit(1)
}
if (process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST) {
  console.error('Recusado: este script é para o projeto real. No emulador use scripts/emulador-sem-servidor.ts.')
  process.exit(1)
}
const fb = initFirebaseFromEnv()
if (!fb.ok || fb.mode !== 'google-cloud') {
  console.error(`Recusado: rode no Cloud Shell com FIREBASE_USE_ADC=1 e FIREBASE_PROJECT_ID (sem chave). ${fb.ok ? '' : fb.reason}`)
  process.exit(1)
}

try {
  const existing = await fb.auth.getUserByEmail(email).catch((e: { code?: string }) => {
    if (e?.code === 'auth/user-not-found') return null
    throw e
  })
  const user = existing ?? (await fb.auth.createUser({ email, displayName: nome, emailVerified: false, disabled: false }))
  const report = await seedServerless(fb.db, { edition, owner: { uid: user.uid, email, displayName: nome } })
  console.log(`Projeto ${fb.projectId}: login ${existing ? 'já existia' : 'criado'} (uid=${user.uid}).`)
  for (const r of report) console.log(`  ${r.companyId}: ${r.created.length ? r.created.join(', ') : 'já estava pronto'}`)
  if (edition === 'universal') console.log('  Você é administrador da plataforma (pode criar empresas de clientes no site).')
  console.log('\nLink para VOCÊ definir a sua senha (uso único; não compartilhe, não mande em chat):')
  console.log(await fb.auth.generatePasswordResetLink(email))
} catch (e) {
  const code = (e as { code?: string })?.code ?? ''
  console.error(`Falhou${code ? ` (${code})` : ''}: ${(e as Error)?.message ?? e}`)
  if (/permission|PERMISSION_DENIED|insufficient/i.test(String((e as Error)?.message) + code))
    console.error('Confira se você está logado com a conta dona do projeto (gcloud auth list) e se o Firestore e o login por e-mail estão ativos.')
  process.exit(1)
}
process.exit(0)
