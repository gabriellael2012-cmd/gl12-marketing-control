import type { FirebaseApp } from 'firebase/app'
import type { Auth } from 'firebase/auth'

/**
 * Edição SEM SERVIDOR (plano Spark do Firebase, grátis): com VITE_CRM_SEM_SERVIDOR=true o site não chama API
 * nenhuma — o "servidor de bolso" (@gl12/crm-core/web) roda aqui no navegador e grava direto no Firestore, e a
 * segurança fica nas regras do Firestore (packages/crm-core/firebase/firestore.rules). Ver docs/CRM_SEM_SERVIDOR.md.
 * O código só é baixado quando o modo está ligado.
 */
export const semServidor = import.meta.env.VITE_CRM_SEM_SERVIDOR === 'true'

const emulatorFirestore = import.meta.env.VITE_FIRESTORE_EMULATOR_HOST || '127.0.0.1:8180'
/** Só nos testes (emulador): prazo curto do "login recente" para ver o pedido de senha sem esperar 10 min. */
const recentLoginSec = Number(import.meta.env.VITE_CRM_RECENT_LOGIN_SEC) || undefined

export function localCrmFetch(app: FirebaseApp, auth: Auth, useEmulators: boolean): typeof fetch {
  let api: Promise<{ fetch: typeof fetch }> | null = null
  const load = () =>
    (api ??= Promise.all([import('@gl12/crm-core/web'), import('firebase/firestore')]).then(([core, sdk]) => {
      const firestore = sdk.getFirestore(app)
      if (useEmulators) {
        const [host, port] = emulatorFirestore.split(':')
        sdk.connectFirestoreEmulator(firestore, host, Number(port))
      }
      return core.createLocalApi({
        sdk,
        firestore,
        edition: 'universal',
        currentUser: async () => {
          const u = auth.currentUser
          if (!u) return null
          const t = await u.getIdTokenResult()
          const authTime = Number(t.claims.auth_time)
          return { uid: u.uid, email: u.email, emailVerified: t.claims.email_verified === true, displayName: u.displayName, ...(Number.isFinite(authTime) ? { authTime } : {}) }
        },
        ...(useEmulators && recentLoginSec ? { recentLoginMaxAgeSec: recentLoginSec } : {}),
        onError: (e) => console.error('CRM:', e),
        ...(useEmulators ? { onRefused: (m: string, path: string, st: number, msg: string) => console.warn(`CRM: ${m} ${path} → ${st} ${msg}`) } : {}),
      })
    }))
  return (async (input: RequestInfo | URL, init?: RequestInit) => (await load()).fetch(input, init)) as typeof fetch
}
