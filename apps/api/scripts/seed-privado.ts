/**
 * Seed IDEMPOTENTE do CRM Privado: cria as 3 empresas fixas (GL12 Studios, GL12 Consulting, SurgiLar), as
 * configurações padrão (com os motivos de perda) e o funil de docs/crm-funis/ para cada uma, aprovado pelo dono
 * em 17/12/2026 (gravado com `suggested: false`, editável em Configurações). Funil que já existe não é tocado.
 * Não cria contato, negócio, tarefa nem qualquer dado de exemplo. Rodar de novo não duplica nem altera nada.
 *
 * Uso (emulador):  npm run seed:privado            (com o emulador rodando: npm run emulators)
 * Banco semeado antes da aprovação: npm run seed:privado -- --reaplicar-sugestoes
 *   troca pelo funil aprovado SÓ o funil que ainda está como sugestão antiga (`suggested: true`) e não tem
 *   negócio, e preenche os motivos de perda SÓ se estiverem vazios. Funil aprovado ou editado no app nunca é tocado.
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

const report = await seedPrivateCompanies(fb.db, { reapplySuggested: process.argv.includes('--reaplicar-sugestoes') })
for (const r of report) {
  const parts = [
    r.created.length ? `criado → ${r.created.join(', ')}` : '',
    r.updated.length ? `reaplicado → ${r.updated.join(', ')}` : '',
    r.kept.length ? `não mexido → ${r.kept.join(', ')}` : '',
  ].filter(Boolean)
  console.log(`${r.companyId}: ${parts.length ? parts.join('; ') : 'já existia (nada alterado)'}`)
}
