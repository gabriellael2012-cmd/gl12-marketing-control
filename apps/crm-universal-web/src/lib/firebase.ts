import { type FirebaseApp, initializeApp } from 'firebase/app'
import { type Auth, connectAuthEmulator, getAuth } from 'firebase/auth'

/**
 * Firebase do CRM Universal (projeto próprio, separado do CRM Privado).
 * Modo emulador (VITE_USE_EMULATORS=true): login pelo emulador do Auth, com projeto "demo-*".
 */
export const useEmulators = import.meta.env.VITE_USE_EMULATORS === 'true'
const emulatorAuthUrl = import.meta.env.VITE_AUTH_EMULATOR_URL || 'http://127.0.0.1:9199'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || (useEmulators ? 'demo-api-key' : undefined),
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || (useEmulators ? 'demo-crm-universal' : undefined),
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
  if (useEmulators) connectAuthEmulator(auth, emulatorAuthUrl, { disableWarnings: true })
}

export { app, auth }
