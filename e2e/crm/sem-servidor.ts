// e2e da edição SEM SERVIDOR: as conferências que antes iam à API (`api()` em lib.mjs) passam pelo MESMO
// "servidor de bolso" do site (@gl12/crm-core/web), aqui no Node, logado como a pessoa (emulador do Auth) e
// gravando no emulador do Firestore com as regras ligadas. Nada de Admin SDK: tudo passa pela regra.
import { deleteApp, initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import * as sdk from 'firebase/firestore'
import { createLocalApi } from '../../packages/crm-core/src/web/index.ts'

type Stack = { edition: 'privado' | 'universal'; project: string; authUrl: string; firestoreUrl: string }
let n = 0

export async function localApiCall(stack: Stack, cred: { email: string; password: string }, method: string, pathname: string, opts: { body?: unknown; company?: string } = {}) {
  const app = initializeApp({ apiKey: 'demo-api-key', projectId: stack.project, appId: 'demo-app' }, `e2e-${++n}`)
  try {
    const auth = getAuth(app)
    connectAuthEmulator(auth, stack.authUrl, { disableWarnings: true })
    const firestore = sdk.getFirestore(app)
    const fsUrl = new URL(stack.firestoreUrl)
    sdk.connectFirestoreEmulator(firestore, fsUrl.hostname, Number(fsUrl.port))
    await signInWithEmailAndPassword(auth, cred.email, cred.password)
    const api = createLocalApi({
      sdk,
      firestore,
      edition: stack.edition,
      currentUser: async () => {
        const u = auth.currentUser
        if (!u) return null
        const t = await u.getIdTokenResult()
        return { uid: u.uid, email: u.email, emailVerified: t.claims.email_verified === true, displayName: u.displayName, authTime: Number(t.claims.auth_time) }
      },
      onError: (e) => console.error('[e2e] servidor de bolso:', e),
    })
    const r = await api.handle({ method, path: pathname.split('?')[0], query: new URLSearchParams(pathname.split('?')[1] ?? ''), body: opts.body, companyHeader: opts.company })
    return { status: r.status, body: r.body ?? null }
  } finally {
    await deleteApp(app)
  }
}
