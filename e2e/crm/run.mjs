#!/usr/bin/env node
// Testes ponta a ponta do CRM (as duas edições), sem nenhum mock: emuladores do Firebase + API + app web reais,
// navegador real (Playwright/Chromium). Para cada edição: sobe a pilha, roda os testes, derruba tudo e confere
// que as portas ficaram livres — inclusive quando um teste falha ou o processo é interrompido (Ctrl+C).
//
// Uso (da raiz):  npm run e2e:crm                       → as duas edições
//                 node e2e/crm/run.mjs --edicao=privado  → só uma
//                 node e2e/crm/run.mjs --edicao=universal --manter   → só sobe a pilha (para olhar no navegador); Ctrl+C derruba
//                 node e2e/crm/run.mjs --sem-servidor     → edição SEM SERVIDOR (plano Spark): sem API, o site grava
//                                                           direto no Firestore do emulador, com as regras ligadas
import { spawn } from 'node:child_process'
import path from 'node:path'

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v = 'true'] = a.replace(/^--/, '').split('='); return [k, v] }))
// precisa valer antes de importar stack.mjs (lá decide quais scripts e processos usar)
if (args['sem-servidor']) process.env.E2E_SEM_SERVIDOR = '1'
const { busyPorts, EDITIONS, killAllSync, OUT_DIR, ROOT, startStack, stopAll, SEM_SERVIDOR } = await import('./stack.mjs')
const editions = !args.edicao || args.edicao === 'todas' ? ['privado', 'universal'] : [args.edicao]
for (const ed of editions) if (!EDITIONS[ed]) { console.error(`Edição desconhecida: ${ed} (use privado, universal ou todas).`); process.exit(2) }

let stopping = false
async function shutdown(code) {
  if (stopping) return
  stopping = true
  await stopAll()
  process.exit(code)
}
process.on('SIGINT', () => { console.log('\n[e2e] interrompido: derrubando tudo…'); void shutdown(130) })
process.on('SIGTERM', () => void shutdown(143))
process.on('exit', killAllSync) // rede de segurança: nada fica rodando

function runTests(edition, stack) {
  return new Promise((resolve) => {
    const file = path.join(ROOT, 'e2e/crm', `${edition}.test.mjs`)
    // sem servidor: o teste carrega o núcleo do CRM (TypeScript) para conferir pelo servidor de bolso → precisa do tsx
    const loader = SEM_SERVIDOR ? ['--import', 'tsx'] : []
    const child = spawn(process.execPath, [...loader, '--test', '--test-concurrency=1', '--test-reporter=spec', file], {
      cwd: ROOT,
      stdio: 'inherit',
      env: { ...process.env, E2E_STACK: JSON.stringify(stack), E2E_OUT_DIR: OUT_DIR },
    })
    child.once('exit', (code) => resolve(code ?? 1))
  })
}

const busy = await busyPorts(editions)
if (busy.length) {
  console.error(`[e2e] Portas ocupadas: ${busy.join(', ')}.\nFeche o que estiver usando essas portas (outro emulador, servidor ou "npm run dev") e rode de novo. Nada foi iniciado.`)
  process.exit(2)
}

const results = {}
try {
  for (const edition of editions) {
    console.log(`\n[e2e] ===== CRM ${edition}: subindo emuladores, API e app web =====`)
    const t0 = Date.now()
    const stack = await startStack(edition)
    console.log(`[e2e] pronto em ${((Date.now() - t0) / 1000).toFixed(1)} s — web ${stack.webUrl}, API ${stack.apiUrl}`)
    if (args.manter) {
      console.log('[e2e] --manter: pilha no ar. Ctrl+C para derrubar.')
      await new Promise(() => {})
    }
    results[edition] = await runTests(edition, stack)
    console.log(`[e2e] derrubando a pilha (${edition})…`)
    await stopAll()
    const left = await busyPorts([edition])
    if (left.length) {
      console.error(`[e2e] ATENÇÃO: portas ainda ocupadas após derrubar: ${left.join(', ')}`)
      results[edition] = results[edition] || 1
    } else console.log(`[e2e] portas da edição ${edition} liberadas.`)
  }
} catch (e) {
  console.error(`[e2e] erro ao preparar a pilha: ${e instanceof Error ? e.message : e}`)
  await stopAll()
  process.exit(1)
}

console.log('\n[e2e] resumo:')
for (const [ed, code] of Object.entries(results)) console.log(`  ${ed}: ${code === 0 ? 'OK' : `FALHOU (código ${code})`}`)
await stopAll()
process.exit(Object.values(results).every((c) => c === 0) ? 0 : 1)
