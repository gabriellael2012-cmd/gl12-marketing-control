/**
 * Seed IDEMPOTENTE do CRM Privado: cria as 3 empresas fixas (GL12 Studios, GL12 Consulting, SurgiLar), as
 * configurações padrão e um funil SUGERIDO para cada (marcado `suggested: true`, editável em Configurações).
 * Não cria contato, negócio, tarefa nem qualquer dado de exemplo. Rodar de novo não duplica nada.
 *
 * Uso (emulador):  npm run seed:privado            (com o emulador rodando: npm run emulators)
 * Projeto REAL:    só com autorização expressa do dono, e com a flag --projeto-real (o script recusa sem ela).
 */
import { initFirebaseFromEnv, seedPrivateCompanies } from '@gl12/crm-core'

const fb = initFirebaseFromEnv()
if (!fb.ok) {
  console.error(`Firebase não configurado: ${fb.reason}`)
  process.exit(1)
}
if (fb.mode !== 'emulator' && !process.argv.includes('--projeto-real')) {
  console.error('Recusado: isto gravaria num projeto Firebase REAL. Rode no emulador, ou (com autorização expressa) use --projeto-real.')
  process.exit(1)
}

const report = await seedPrivateCompanies(fb.db)
for (const r of report) console.log(`${r.companyId}: ${r.created.length ? `criado → ${r.created.join(', ')}` : 'já existia (nada alterado)'}`)
