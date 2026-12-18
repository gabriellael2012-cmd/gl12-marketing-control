// Script scripts/novo-cliente.ts rodado de verdade (processo separado) no emulador; e recusa fora dele.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { generateKeyPairSync } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { before, test } from 'node:test'
import { db, installIndexGuard, wipeEmulator } from './test/helpers.js'

installIndexGuard()
const pkgDir = fileURLToPath(new URL('..', import.meta.url))
const run = (args: string[], env: NodeJS.ProcessEnv = process.env) =>
  spawnSync(process.execPath, ['--import', 'tsx', 'scripts/novo-cliente.ts', ...args], { cwd: pkgDir, env, encoding: 'utf8', timeout: 60_000 })
const count = async (col: string) => (await db.collection(col).get()).size

before(wipeEmulator)

test('cria empresa + configurações + funil do modelo + convite do 1º admin; sem dado de exemplo', async () => {
  const r = run(['--nome=Loja de Tintas Teste', '--email-admin=Dona@Loja.invalid', '--funil=pedidos', '--cor=#0f766e', '--logo=https://cdn.exemplo.invalid/logo.png'])
  assert.equal(r.status, 0, r.stderr)
  const companyId = /Empresa criada: (\S+)/.exec(r.stdout)?.[1]
  assert.match(companyId ?? '', /^loja-de-tintas-teste-[0-9a-f]{8}$/)
  const code = /código: (\S+)/.exec(r.stdout)?.[1]
  const settings = (await db.collection('crm_settings').doc(companyId!).get()).data()!
  assert.deepEqual(settings.branding, { displayName: 'Loja de Tintas Teste', primaryColor: '#0F766E', logoUrl: 'https://cdn.exemplo.invalid/logo.png' })
  assert.deepEqual(settings.lostReasons, ['Achou o preço alto', 'Frete ou prazo de entrega não atendeu', 'Comprou em outro lugar', 'Parou de responder', 'Produto, tamanho ou cor indisponível', 'Desistiu da compra'])
  assert.match(r.stdout, /Motivos de perda padrão \(6, editáveis em Configurações\)/)
  const pipes = (await db.collection('crm_pipelines').where('companyId', '==', companyId).get()).docs.map((d) => d.data())
  assert.equal(pipes.length, 1)
  assert.equal(pipes[0].suggested, true)
  assert.deepEqual(pipes[0].stages.map((s: { name: string }) => s.name), ['Pedido recebido', 'Em separação', 'Conferência', 'Saiu para entrega', 'Entregue', 'Cancelado'])
  const inv = (await db.collection('crm_invites').where('companyId', '==', companyId).get()).docs[0].data()
  assert.equal(inv.email, 'dona@loja.invalid')
  assert.equal(inv.role, 'admin')
  assert.equal(inv.code, code)
  assert.equal(await count('crm_contacts'), 0)
  assert.equal(await count('crm_deals'), 0)
  const audit = JSON.stringify((await db.collection('crm_audit').where('companyId', '==', companyId).get()).docs.map((d) => d.data()))
  assert.equal(audit.includes(code!), false) // código do convite não vai para a auditoria
})

test('argumentos inválidos → sai com erro e não grava nada', async () => {
  const antes = await count('crm_companies')
  for (const args of [['--nome=X Teste', '--email-admin=a@b.invalid', '--funil=pedidos', '--cor=azul'], ['--nome=X Teste', '--email-admin=sem-arroba', '--funil=vendas'], ['--nome=X Teste', '--email-admin=a@b.invalid', '--funil=outro'], ['--nome=X Teste', '--email-admin=a@b.invalid', '--funil=vendas', '--logo=http://inseguro.invalid/l.png']]) {
    const r = run(args)
    assert.equal(r.status, 1, args.join(' '))
    assert.match(r.stderr, /Dados inválidos/)
  }
  assert.equal(await count('crm_companies'), antes)
})

test('fora do emulador: recusa projeto real sem --projeto-real (antes de qualquer acesso à rede)', () => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const fake = { type: 'service_account', project_id: 'projeto-real-ficticio', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }), client_email: 'teste@projeto-real-ficticio.iam.gserviceaccount.com' }
  const env: NodeJS.ProcessEnv = { PATH: process.env.PATH, FIREBASE_SERVICE_ACCOUNT: JSON.stringify(fake) }
  const r = run(['--nome=Real Teste', '--email-admin=a@b.invalid', '--funil=vendas'], env)
  assert.equal(r.status, 1)
  assert.match(r.stderr, /Recusado: isto gravaria num projeto Firebase REAL/)
  const semNada = run(['--nome=Real Teste', '--email-admin=a@b.invalid', '--funil=vendas'], { PATH: process.env.PATH })
  assert.equal(semNada.status, 1)
  assert.match(semNada.stderr, /Firebase não configurado/)
  const emuladorComProjetoReal = run(['--nome=Real Teste', '--email-admin=a@b.invalid', '--funil=vendas'], { PATH: process.env.PATH, FIRESTORE_EMULATOR_HOST: '127.0.0.1:1', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:2', GCLOUD_PROJECT: 'projeto-real' })
  assert.equal(emuladorComProjetoReal.status, 1)
})
