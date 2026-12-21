// Sobe e derruba a pilha local de cada edição do CRM para os testes ponta a ponta:
// emuladores do Firebase (Firestore + Auth, projeto demo-*), servidor da API e app web (Vite).
// Tudo local, sem credencial real e sem host externo. Cada processo é iniciado no seu próprio grupo
// (detached) e encerrado pelo PID que guardamos aqui (o grupo inteiro: o emulador abre um Java filho).
import { spawn, spawnSync } from 'node:child_process'
import { closeSync, mkdirSync, openSync } from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const OUT_DIR = path.join(ROOT, '.e2e-saida')
const BIN = path.join(ROOT, 'node_modules/.bin')
// firebase-tools 15 (o 16 exige Java 25): instalado em apps/api
const FIREBASE = path.join(ROOT, 'apps/api/node_modules/.bin/firebase')
const TSX = path.join(BIN, 'tsx')
const VITE = path.join(BIN, 'vite')

/** Configuração de cada edição (portas = as dos arquivos firebase.<edição>.json e dos servidores). */
export const EDITIONS = {
  privado: {
    project: 'demo-gl12',
    firebaseConfig: 'packages/crm-core/firebase/firebase.privado.json',
    ports: { firestore: 8080, auth: 9099, hub: 4400, logging: 4500, api: 3001, web: 5173 },
    apiDir: 'apps/api',
    webDir: 'apps/web',
    basePath: '/crm',
    loginPath: '/login',
  },
  universal: {
    project: 'demo-crm-universal',
    firebaseConfig: 'packages/crm-core/firebase/firebase.universal.json',
    ports: { firestore: 8180, auth: 9199, hub: 4410, logging: 4510, api: 3002, web: 5174 },
    apiDir: 'apps/crm-universal-api',
    webDir: 'apps/crm-universal-web',
    basePath: '',
    loginPath: '/entrar',
  },
}

/** uid fixo do administrador da plataforma nos testes da universal. */
export const PLATFORM_ADMIN_UID = 'e2e-plataforma'

/** Login recente exigido pela API nos testes (produção: 600 s). */
export const RECENT_LOGIN_E2E_SEC = 25

const started = [] // { name, pid, child, exited }

export function emulatorEnv(edition) {
  const e = EDITIONS[edition]
  return {
    FIRESTORE_EMULATOR_HOST: `127.0.0.1:${e.ports.firestore}`,
    FIREBASE_AUTH_EMULATOR_HOST: `127.0.0.1:${e.ports.auth}`,
    FIREBASE_PROJECT_ID: e.project,
    GCLOUD_PROJECT: e.project,
  }
}

function portInUse(port) {
  return new Promise((resolve) => {
    const s = net.connect({ host: '127.0.0.1', port })
    s.once('connect', () => { s.destroy(); resolve(true) })
    s.once('error', () => resolve(false))
  })
}

export async function busyPorts(editions) {
  const busy = []
  for (const ed of editions) for (const [name, port] of Object.entries(EDITIONS[ed].ports)) if (await portInUse(port)) busy.push(`${ed}/${name}:${port}`)
  return busy
}

async function waitFor(name, check, { timeoutMs = 90_000, proc } = {}) {
  const until = Date.now() + timeoutMs
  while (Date.now() < until) {
    if (proc?.exited) throw new Error(`${name} terminou antes de ficar pronto (veja .e2e-saida/${proc.name}.log)`)
    try { if (await check()) return } catch { /* ainda subindo */ }
    await new Promise((r) => setTimeout(r, 300))
  }
  throw new Error(`${name} não ficou pronto em ${Math.round(timeoutMs / 1000)} s`)
}

const httpOk = (url) => async () => (await fetch(url)).status < 500

function startProcess(name, cmd, args, { cwd = ROOT, env = {} } = {}) {
  mkdirSync(OUT_DIR, { recursive: true })
  const log = openSync(path.join(OUT_DIR, `${name}.log`), 'w')
  const child = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, detached: true, stdio: ['ignore', log, log] })
  closeSync(log)
  const entry = { name, pid: child.pid, child, exited: false }
  child.once('exit', () => { entry.exited = true })
  started.push(entry)
  return entry
}

function run(name, cmd, args, { env = {}, cwd = ROOT } = {}) {
  const r = spawnSync(cmd, args, { cwd, env: { ...process.env, ...env }, encoding: 'utf8' })
  if (r.status !== 0) throw new Error(`${name} falhou (${r.status}):\n${r.stdout}\n${r.stderr}`)
  return r.stdout
}

/** Edição sem servidor (--sem-servidor): sem API; o site grava direto no Firestore do emulador, com as regras. */
export const SEM_SERVIDOR = process.env.E2E_SEM_SERVIDOR === '1'

/**
 * Cria usuário de teste no emulador pelo script do projeto (packages/crm-core/scripts/emulador-usuario.ts; sem
 * servidor: emulador-sem-servidor.ts, com a equipe em crm_members e o admin da plataforma no perfil).
 */
export function createEmulatorUser(edition, { email, password, uid, name, roles = {} }) {
  const script = SEM_SERVIDOR ? 'emulador-sem-servidor.ts' : 'emulador-usuario.ts'
  const args = [path.join(ROOT, 'packages/crm-core/scripts', script), `--email=${email}`, `--senha=${password}`]
  if (SEM_SERVIDOR && uid === PLATFORM_ADMIN_UID) args.push('--plataforma')
  if (uid) args.push(`--uid=${uid}`)
  if (name) args.push(`--nome=${name}`)
  const papeis = Object.entries(roles).map(([c, r]) => `${c}:${r}`).join(',')
  if (papeis) args.push(`--papeis=${papeis}`)
  return run(`usuário ${email}`, TSX, args, { env: emulatorEnv(edition) })
}

/**
 * Sobe a pilha de uma edição: emuladores → (seed, na privada) → API → web.
 * Devolve as URLs. Use stopAll() no fim (mesmo em falha).
 */
export async function startStack(edition) {
  const e = EDITIONS[edition]
  const env = emulatorEnv(edition)

  const emu = startProcess(`${edition}-emuladores`, FIREBASE, ['-c', e.firebaseConfig, 'emulators:start', '--only', 'firestore,auth', '--project', e.project])
  await waitFor(`emulador do Firestore (${edition})`, httpOk(`http://127.0.0.1:${e.ports.firestore}/`), { proc: emu })
  await waitFor(`emulador do Auth (${edition})`, httpOk(`http://127.0.0.1:${e.ports.auth}/`), { proc: emu })

  if (SEM_SERVIDOR) {
    if (edition === 'privado') run('empresas da privada (sem servidor)', TSX, [path.join(ROOT, 'packages/crm-core/scripts/emulador-sem-servidor.ts'), '--empresas'], { env })
    const web = startProcess(`${edition}-web`, VITE, ['--port', String(e.ports.web), '--strictPort', '--host', '127.0.0.1'], {
      cwd: path.join(ROOT, e.webDir),
      env: {
        VITE_USE_EMULATORS: 'true',
        VITE_AUTH_EMULATOR_URL: `http://127.0.0.1:${e.ports.auth}`,
        VITE_FIRESTORE_EMULATOR_HOST: `127.0.0.1:${e.ports.firestore}`,
        VITE_CRM_SEM_SERVIDOR: 'true',
        VITE_CRM_RECENT_LOGIN_SEC: String(RECENT_LOGIN_E2E_SEC),
        VITE_FIREBASE_API_KEY: '',
        VITE_FIREBASE_PROJECT_ID: '',
        VITE_FIREBASE_APP_ID: '',
        VITE_CRM_API_URL: '',
        // nenhuma API no ar: se o site tentar chamar /api, o proxy falha (e o teste mostra)
        CRM_API_PROXY_TARGET: 'http://127.0.0.1:9',
      },
    })
    await waitFor(`app web (${edition})`, httpOk(`http://127.0.0.1:${e.ports.web}/`), { proc: web })
    return {
      edition,
      semServidor: true,
      webUrl: `http://127.0.0.1:${e.ports.web}`,
      apiUrl: '(sem servidor)',
      authUrl: `http://127.0.0.1:${e.ports.auth}`,
      firestoreUrl: `http://127.0.0.1:${e.ports.firestore}`,
      project: e.project,
      basePath: e.basePath,
      loginPath: e.loginPath,
    }
  }

  if (edition === 'privado') run('seed da privada', TSX, [path.join(ROOT, 'apps/api/scripts/seed-privado.ts')], { env })

  const api = startProcess(`${edition}-api`, TSX, ['src/index.ts'], {
    cwd: path.join(ROOT, e.apiDir),
    env: {
      ...env,
      PORT: String(e.ports.api),
      NODE_ENV: 'development',
      ...(edition === 'universal' ? { PLATFORM_ADMIN_UIDS: PLATFORM_ADMIN_UID } : {}),
      EMAIL_VERIFICATION_EXEMPT_UIDS: '',
      // login recente bem curto, para o teste ver o pedido de senha sem esperar 10 min (o servidor aceita 1–600 s)
      RECENT_LOGIN_MAX_AGE_SEC: String(RECENT_LOGIN_E2E_SEC),
    },
  })
  await waitFor(`API (${edition})`, httpOk(`http://127.0.0.1:${e.ports.api}/health`), { proc: api })

  const web = startProcess(`${edition}-web`, VITE, ['--port', String(e.ports.web), '--strictPort', '--host', '127.0.0.1'], {
    cwd: path.join(ROOT, e.webDir),
    env: {
      VITE_USE_EMULATORS: 'true',
      VITE_AUTH_EMULATOR_URL: `http://127.0.0.1:${e.ports.auth}`,
      VITE_FIREBASE_API_KEY: '',
      VITE_FIREBASE_PROJECT_ID: '',
      VITE_FIREBASE_APP_ID: '',
      VITE_CRM_API_URL: '',
      CRM_API_PROXY_TARGET: `http://127.0.0.1:${e.ports.api}`,
    },
  })
  await waitFor(`app web (${edition})`, httpOk(`http://127.0.0.1:${e.ports.web}/`), { proc: web })

  return {
    edition,
    webUrl: `http://127.0.0.1:${e.ports.web}`,
    apiUrl: `http://127.0.0.1:${e.ports.api}/api/crm`,
    authUrl: `http://127.0.0.1:${e.ports.auth}`,
    firestoreUrl: `http://127.0.0.1:${e.ports.firestore}`,
    project: e.project,
    basePath: e.basePath,
    loginPath: e.loginPath,
  }
}

const alive = (pid) => { try { process.kill(-pid, 0); return true } catch { return false } }

/** Encerra (grupo inteiro) cada processo que ESTE script iniciou, na ordem inversa. SIGTERM, depois SIGKILL. */
export async function stopAll() {
  for (const p of started.reverse()) {
    if (!alive(p.pid)) continue
    try { process.kill(-p.pid, 'SIGTERM') } catch { /* já saiu */ }
    const until = Date.now() + 15_000
    while (alive(p.pid) && Date.now() < until) await new Promise((r) => setTimeout(r, 200))
    if (alive(p.pid)) {
      try { process.kill(-p.pid, 'SIGKILL') } catch { /* já saiu */ }
      console.warn(`[e2e] ${p.name} (pid ${p.pid}) não saiu com SIGTERM; encerrado com SIGKILL.`)
    }
  }
  started.length = 0
}

/** Encerramento síncrono de emergência (saída abrupta do Node): SIGKILL nos grupos que iniciamos. */
export function killAllSync() {
  for (const p of started) { try { process.kill(-p.pid, 'SIGKILL') } catch { /* já saiu */ } }
}
