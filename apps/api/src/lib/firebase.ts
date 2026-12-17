import { initFirebaseFromEnv } from '@gl12/crm-core'

/**
 * Firebase Admin do CRM Privado / Marketing Control.
 *  - Emulador: FIRESTORE_EMULATOR_HOST + FIREBASE_AUTH_EMULATOR_HOST + projeto "demo-*" (GCLOUD_PROJECT ou
 *    FIREBASE_PROJECT_ID) → inicializa SEM credencial (initializeApp({ projectId })); nunca usa conta real.
 *  - Real: FIREBASE_SERVICE_ACCOUNT (JSON ou base64 do JSON), só como segredo do ambiente.
 * A lógica fica em @gl12/crm-core (initFirebaseFromEnv) e é a mesma do CRM Universal.
 */
const fb = initFirebaseFromEnv()
if (!fb.ok) console.error(`Firebase Admin não configurado: ${fb.reason}`)
else if (fb.mode === 'emulator') console.log(`Firebase Admin em modo EMULADOR (projeto ${fb.projectId}).`)

export const firebase = fb
export const isFirebaseAdminConfigured = fb.ok
export const auth = fb.ok ? fb.auth : undefined
export const db = fb.ok ? fb.db : undefined
