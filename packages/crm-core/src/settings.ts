import type { CompanySettings, CompanySummary, SessionResponse } from '@gl12/crm-contract'
import { companyAllowed, readCompany, type Ctx, type CrmDeps } from './context.js'
import { assertCan } from './permissions.js'
import { CrmError, type AuthenticatedUser } from './types.js'
import { parseSettingsPatch } from './validate.js'

export async function getSettings(ctx: Ctx): Promise<CompanySettings> {
  assertCan(ctx.actor, 'crm_settings', 'read')
  return (await readCompany(ctx, ctx.actor.companyId)).settings
}

/** Só admin. Na edição privada a marca é fixa no código (somente leitura). */
export async function patchSettings(ctx: Ctx, body: unknown): Promise<CompanySettings> {
  assertCan(ctx.actor, 'crm_settings', 'write')
  const patch = parseSettingsPatch(body)
  if (patch.branding && ctx.edition === 'privado') throw new CrmError(400, 'Na edição privada a marca de cada empresa é fixa e não pode ser alterada.')
  const current = (await readCompany(ctx, ctx.actor.companyId)).settings
  const next: Record<string, unknown> = { ...patch }
  if (patch.branding) next.branding = { ...current.branding, ...patch.branding }
  if (next.branding && (next.branding as { logoUrl?: string }).logoUrl === '') delete (next.branding as { logoUrl?: string }).logoUrl
  const loaded = await ctx.repo.load('crm_settings', ctx.actor.companyId).catch(() => null)
  const w = ctx.repo.writer()
  if (loaded) w.update('crm_settings', loaded, next)
  else w.create('crm_settings', { tags: current.tags, lostReasons: current.lostReasons, hideValuesFromAtendente: current.hideValuesFromAtendente, defaultStaleDays: current.defaultStaleDays, ...(ctx.edition === 'universal' ? { branding: current.branding } : {}), ...next }, { id: ctx.actor.companyId })
  await w.commit()
  return (await readCompany(ctx, ctx.actor.companyId)).settings
}

/** GET /session — não exige empresa (o usuário pode ainda não ter nenhuma, ex.: antes de aceitar convite). */
export async function buildSession(deps: CrmDeps, user: AuthenticatedUser): Promise<SessionResponse> {
  const allowed = companyAllowed(deps)
  const ids = Object.keys(user.companyRoles).filter(allowed).sort()
  const companies: CompanySummary[] = []
  for (const id of ids) {
    const c = await readCompany(deps, id)
    if (!c.exists) continue // empresa apagada/inexistente não aparece
    companies.push({ id, name: c.name, role: user.companyRoles[id], branding: c.settings.branding })
  }
  return {
    edition: deps.edition,
    user: { uid: user.uid, email: user.email, displayName: user.displayName },
    companies,
    ...(deps.edition === 'universal' ? { isPlatformAdmin: deps.platformAdminUids.has(user.uid) } : {}),
  }
}
