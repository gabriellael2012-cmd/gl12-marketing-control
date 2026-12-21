import { applicationDefault, cert, getApps, initializeApp, type App } from 'firebase-admin/app'
import { getAuth, type Auth } from 'firebase-admin/auth'
import { getFirestore, type Firestore } from 'firebase-admin/firestore'

export type FirebaseFromEnv =
  | { ok: true; mode: 'emulator' | 'service-account' | 'google-cloud'; projectId: string | undefined; app: App; db: Firestore; auth: Auth }
  | { ok: false; reason: string }

/** Aceita o JSON bruto da conta de serviço ou o mesmo JSON em base64 (uma linha só). */
export function parseServiceAccount(value: string) {
  const trimmed = value.trim()
  const json = trimmed.startsWith('{') ? trimmed : Buffer.from(trimmed, 'base64').toString('utf8')
  return JSON.parse(json)
}

/**
 * Inicializa o Firebase Admin a partir do ambiente.
 *  - Modo emulador: FIRESTORE_EMULATOR_HOST e FIREBASE_AUTH_EMULATOR_HOST definidos E projeto começando com
 *    "demo-" (GCLOUD_PROJECT ou FIREBASE_PROJECT_ID). Inicializa SEM credencial; nunca usa conta de serviço.
 *    Se os hosts do emulador estiverem definidos mas o projeto não for "demo-*", recusa (evita misturar
 *    emulador com projeto real).
 *  - Modo normal: FIREBASE_SERVICE_ACCOUNT (segredo do ambiente; nunca no código).
 *  - Modo Google Cloud (sem chave): no Cloud Run (K_SERVICE definido) ou com FIREBASE_USE_ADC=1 (ex.: Cloud Shell),
 *    e sem FIREBASE_SERVICE_ACCOUNT, usa a credencial do próprio ambiente Google (Application Default Credentials).
 *    Exige FIREBASE_PROJECT_ID (ou GCLOUD_PROJECT) para nunca cair no projeto errado. Nenhum arquivo de chave existe.
 */
export function initFirebaseFromEnv(env: NodeJS.ProcessEnv = process.env): FirebaseFromEnv {
  const projectId = env.FIREBASE_PROJECT_ID || env.GCLOUD_PROJECT || undefined
  const emulatorHosts = !!env.FIRESTORE_EMULATOR_HOST || !!env.FIREBASE_AUTH_EMULATOR_HOST
  const done = (mode: 'emulator' | 'service-account' | 'google-cloud', app: App): FirebaseFromEnv => ({ ok: true, mode, projectId: app.options.projectId ?? projectId, app, db: getFirestore(app), auth: getAuth(app) })

  if (emulatorHosts) {
    if (!env.FIRESTORE_EMULATOR_HOST || !env.FIREBASE_AUTH_EMULATOR_HOST)
      return { ok: false, reason: 'Modo emulador exige FIRESTORE_EMULATOR_HOST e FIREBASE_AUTH_EMULATOR_HOST.' }
    if (!projectId || !projectId.startsWith('demo-'))
      return { ok: false, reason: 'Modo emulador exige projeto "demo-*" (FIREBASE_PROJECT_ID ou GCLOUD_PROJECT).' }
    const app = getApps()[0] ?? initializeApp({ projectId })
    return done('emulator', app)
  }
  if (getApps().length) return done('service-account', getApps()[0])
  const googleCloud = !!env.K_SERVICE || env.FIREBASE_USE_ADC === '1'
  if (!env.FIREBASE_SERVICE_ACCOUNT && googleCloud) {
    if (!projectId || projectId.startsWith('demo-'))
      return { ok: false, reason: 'Modo Google Cloud exige FIREBASE_PROJECT_ID (ou GCLOUD_PROJECT) com o id do projeto real.' }
    try {
      return done('google-cloud', initializeApp({ credential: applicationDefault(), projectId }))
    } catch {
      return { ok: false, reason: 'Credencial do Google Cloud indisponível neste ambiente.' }
    }
  }
  if (!env.FIREBASE_SERVICE_ACCOUNT) return { ok: false, reason: 'FIREBASE_SERVICE_ACCOUNT ausente (ou rode no Cloud Run / com FIREBASE_USE_ADC=1).' }
  try {
    const app = initializeApp({ credential: cert(parseServiceAccount(env.FIREBASE_SERVICE_ACCOUNT)) })
    return done('service-account', app)
  } catch {
    return { ok: false, reason: 'FIREBASE_SERVICE_ACCOUNT inválido — confira o JSON (ou base64 do JSON) da conta de serviço.' }
  }
}

/** Lista de uids separados por vírgula (ex.: PLATFORM_ADMIN_UIDS). */
export const parseUidList = (v: string | undefined) => (v ?? '').split(',').map((s) => s.trim()).filter((s) => /^[A-Za-z0-9_-]{1,128}$/.test(s))
