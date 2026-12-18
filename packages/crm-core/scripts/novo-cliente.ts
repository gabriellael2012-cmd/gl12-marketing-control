/**
 * Cria a empresa de um NOVO CLIENTE a partir da base do CRM (ver docs/PLAYBOOK_NOVO_CRM.md):
 * empresa + configurações (nome, cor, logo e os motivos de perda padrão do modelo; "vazio" começa sem nenhum)
 * + funil do modelo escolhido (SUGESTÃO editável) + convite do primeiro administrador (código para COPIAR e
 * mandar ao cliente; nada é enviado). Sem dado de exemplo.
 *
 * Por padrão só roda no EMULADOR (projeto demo-*). Em projeto REAL, só com autorização expressa do dono e a
 * flag --projeto-real (credencial vinda do ambiente, nunca do código).
 *
 * Uso (de apps/crm-universal-api ou do projeto do cliente):
 *   tsx ../../packages/crm-core/scripts/novo-cliente.ts --nome="Loja Exemplo" --email-admin=dono@loja.com \
 *       --funil=vendas|servicos|pedidos|vazio [--cor=#0F766E] [--logo=https://...] [--nome-exibido="Loja"]
 */
import { CrmError, PIPELINE_TEMPLATES, initFirebaseFromEnv, parseCompanyCreate, provisionCompany } from '../src/index.js'

const args = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => {
  const [k, ...v] = a.slice(2).split('=')
  return [k, v.join('=')]
}))

const fb = initFirebaseFromEnv()
if (!fb.ok) {
  console.error(`Firebase não configurado: ${fb.reason}`)
  process.exit(1)
}
if (fb.mode !== 'emulator' && !('projeto-real' in args)) {
  console.error('Recusado: isto gravaria num projeto Firebase REAL. Rode no emulador, ou (com autorização expressa do dono) use --projeto-real.')
  process.exit(1)
}

let input
try {
  input = parseCompanyCreate({
    name: args.nome,
    firstAdminEmail: args['email-admin'],
    pipelineTemplate: args.funil,
    ...(args.cor || args.logo || args['nome-exibido']
      ? { branding: { ...(args['nome-exibido'] ? { displayName: args['nome-exibido'] } : {}), ...(args.cor ? { primaryColor: args.cor } : {}), ...(args.logo ? { logoUrl: args.logo } : {}) } }
      : {}),
  })
} catch (e) {
  console.error(`Dados inválidos: ${e instanceof CrmError ? e.message : 'confira os argumentos.'}`)
  console.error('Uso: --nome="..." --email-admin=... --funil=vendas|servicos|pedidos|vazio [--cor=#RRGGBB] [--logo=https://...] [--nome-exibido="..."]')
  process.exit(1)
}

const r = await provisionCompany(fb.db, input, { actorUid: 'script-novo-cliente' })
console.log(`Empresa criada: ${r.companyId} (${fb.mode === 'emulator' ? 'EMULADOR' : 'PROJETO REAL'})`)
const motivos = PIPELINE_TEMPLATES[input.pipelineTemplate].lostReasons
console.log(motivos.length
  ? `Motivos de perda padrão (${motivos.length}, editáveis em Configurações): ${motivos.join('; ')}`
  : 'Motivos de perda: nenhum (modelo em branco; ao perder um negócio, a pessoa escreve o motivo).')
console.log(`Convite do primeiro administrador (${r.invite.email}), válido até ${r.invite.expiresAt}:`)
console.log(`  código: ${r.invite.code}`)
console.log('Copie o código e mande ao cliente por um canal seu. O sistema não envia nada.')
