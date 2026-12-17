import type { Branding, CompanySettings, Edition } from '@gl12/crm-contract'
import type { Firestore } from 'firebase-admin/firestore'
import { DEFAULT_STALE_DAYS, NEUTRAL_COLOR, defaultSettings, type FixedCompany } from './editions.js'
import { rolesFromUserDoc } from './permissions.js'
import type { CrmRepo } from './repo.js'
import { CrmError, USERS_COLLECTION, type Actor, type AuthenticatedUser, type Doc } from './types.js'

/** Dependências e configuração da edição (montadas uma vez em createCrmRouter). */
export type CrmDeps = {
  db: Firestore
  edition: Edition
  now: () => Date
  /** Edição privada: empresas fixas (com marca). Universal: null (empresas vêm do banco). */
  fixedCompanies: Readonly<Record<string, FixedCompany>> | null
  platformAdminUids: ReadonlySet<string>
  /** Aceitar convite exige e-mail verificado, exceto para estes uids (o dono; env EMAIL_VERIFICATION_EXEMPT_UIDS). */
  emailVerificationExemptUids: ReadonlySet<string>
}

/** Contexto de uma requisição já ligada a uma empresa. */
export type Ctx = CrmDeps & { user: AuthenticatedUser; actor: Actor; repo: CrmRepo }

export const companyAllowed = (deps: Pick<CrmDeps, 'fixedCompanies'>) => (companyId: string) =>
  deps.fixedCompanies ? Object.hasOwn(deps.fixedCompanies, companyId) : true

/** Lê nome + configurações de uma empresa, já com os padrões e a marca correta da edição. */
export async function readCompany(deps: CrmDeps, companyId: string): Promise<{ name: string; settings: CompanySettings; exists: boolean }> {
  const [companySnap, settingsSnap] = await deps.db.getAll(deps.db.collection('crm_companies').doc(companyId), deps.db.collection('crm_settings').doc(companyId))
  const companyData = companySnap.exists && companySnap.data()?.companyId === companyId ? companySnap.data()! : undefined
  const s = settingsSnap.exists && settingsSnap.data()?.companyId === companyId ? (settingsSnap.data() as Doc) : {}
  const fixed = deps.fixedCompanies?.[companyId]
  const name = fixed?.name ?? (typeof companyData?.name === 'string' ? companyData.name : companyId)
  const storedBranding = (s.branding ?? {}) as Partial<Branding>
  const branding: Branding = fixed
    ? { ...fixed.branding }
    : {
        displayName: storedBranding.displayName || name,
        primaryColor: storedBranding.primaryColor || NEUTRAL_COLOR,
        ...(storedBranding.logoUrl ? { logoUrl: storedBranding.logoUrl } : {}),
      }
  const base = defaultSettings(branding)
  return {
    name,
    exists: !!fixed || !!companyData,
    settings: {
      tags: Array.isArray(s.tags) ? (s.tags as string[]) : base.tags,
      lostReasons: Array.isArray(s.lostReasons) ? (s.lostReasons as string[]) : base.lostReasons,
      hideValuesFromAtendente: typeof s.hideValuesFromAtendente === 'boolean' ? s.hideValuesFromAtendente : false,
      defaultStaleDays: typeof s.defaultStaleDays === 'number' ? s.defaultStaleDays : DEFAULT_STALE_DAYS,
      branding,
    },
  }
}

/** Membro da empresa (para validar responsável de contato/negócio/tarefa). Com cache por requisição. */
export function memberChecker(ctx: Ctx) {
  const cache = new Map<string, Promise<boolean>>()
  const isMember = (uid: string) => {
    if (uid === ctx.actor.uid) return Promise.resolve(true)
    let p = cache.get(uid)
    if (!p) {
      p = ctx.db.collection(USERS_COLLECTION).doc(uid).get().then((s) => s.exists && Object.hasOwn(rolesFromUserDoc(s.data()), ctx.actor.companyId))
      cache.set(uid, p)
    }
    return p
  }
  return {
    isMember,
    /** '' (sem dono) sempre vale; qualquer outro uid precisa ser membro da empresa. */
    async assertOwner(uid: string | undefined) {
      if (!uid) return
      if (uid.includes('/') || !(await isMember(uid))) throw new CrmError(400, 'Responsável não é membro desta empresa.')
    },
  }
}

export async function displayNameOf(ctx: Pick<Ctx, 'db'>, uid: string): Promise<string> {
  if (!uid) return ''
  const s = await ctx.db.collection(USERS_COLLECTION).doc(uid).get()
  const d = s.data() ?? {}
  if (typeof d.displayName === 'string' && d.displayName) return d.displayName
  return ''
}
