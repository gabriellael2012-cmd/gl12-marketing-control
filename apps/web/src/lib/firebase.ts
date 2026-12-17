import { type FirebaseApp, initializeApp } from 'firebase/app'
import type { AppCheck } from 'firebase/app-check'
import { type Auth, connectAuthEmulator, getAuth } from 'firebase/auth'

/**
 * Modo emulador (VITE_USE_EMULATORS=true): o login usa o emulador do Firebase Auth
 * (http://127.0.0.1:9099) e, se a configuração do projeto não foi informada, usa um
 * projeto "demo-*" — nenhuma credencial real é necessária nem usada.
 */
export const useEmulators = import.meta.env.VITE_USE_EMULATORS === 'true'
const emulatorAuthUrl = import.meta.env.VITE_AUTH_EMULATOR_URL || 'http://127.0.0.1:9099'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || (useEmulators ? 'demo-api-key' : undefined),
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || (useEmulators ? 'demo-gl12' : undefined),
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || (useEmulators ? 'demo-app' : undefined),
}

export const isFirebaseConfigured = Boolean(config.apiKey && config.projectId && config.appId)

let app: FirebaseApp | undefined
let auth: Auth | undefined

if (isFirebaseConfigured) {
  app = initializeApp(config)
  auth = getAuth(app)
  auth.languageCode = 'pt-BR' // e-mails do Firebase (confirmação, nova senha) em português
  if (useEmulators) connectAuthEmulator(auth, emulatorAuthUrl, { disableWarnings: true })
}

export { app, auth }

/** Encerrar a sessão depois de N minutos sem uso (padrão 480 = 8 h; 0 desliga). */
const idleRaw = import.meta.env.VITE_IDLE_TIMEOUT_MINUTES as string | undefined
const idleN = idleRaw ? Number(idleRaw) : Number.NaN
export const idleTimeoutMinutes = Number.isFinite(idleN) && idleN >= 0 ? idleN : 480

/**
 * App Check (opcional, DESLIGADO por padrão): só liga com VITE_APP_CHECK_SITE_KEY (chave do site do reCAPTCHA
 * Enterprise registrada no console). O módulo só é carregado quando ligado. A API só exige o token com
 * APP_CHECK_ENFORCE=true no servidor. Ver docs/CRM_SEGURANCA.md.
 */
const appCheckSiteKey = import.meta.env.VITE_APP_CHECK_SITE_KEY as string | undefined
let appCheck: AppCheck | undefined
export const appCheckEnabled = Boolean(app && appCheckSiteKey && !useEmulators)
export async function getAppCheckToken(): Promise<string | null> {
  if (!app || !appCheckSiteKey || useEmulators) return null
  try {
    const m = await import('firebase/app-check')
    appCheck ??= m.initializeAppCheck(app, { provider: new m.ReCaptchaEnterpriseProvider(appCheckSiteKey), isTokenAutoRefreshEnabled: true })
    return (await m.getToken(appCheck)).token
  } catch {
    return null // sem token: se o servidor exigir, ele recusa (401 app_check_required)
  }
}
