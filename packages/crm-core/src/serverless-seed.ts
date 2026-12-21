// Primeiro acesso da edição SEM SERVIDOR (plano Spark). Roda UMA vez, pelo dono, no Cloud Shell, com o login dele
// (sem chave de conta de serviço): scripts/primeiro-acesso-spark.ts. Também usado nos testes (emulador).
//
// Privado: cria as 3 empresas fixas, as configurações (motivos de perda aprovados), o funil aprovado (17/12/2026) e
// põe o dono como administrador de cada uma (crm_members + e-mail), com o contador de administradores certo.
// Universal: marca o dono como administrador da plataforma (cria empresas pelo site).
// Em ambos: o dono fica isento da confirmação de e-mail (decisão de 17/12/2026: só ele).
//
// Idempotente: rodar de novo não duplica nem altera o que já existe. Nenhum contato, negócio ou dado de exemplo.
// Tudo é gravado com `rev` e auditoria no formato que a regra do Firestore espera, para o site poder editar depois.
import type { Firestore } from 'firebase-admin/firestore'
import type { Edition } from '@gl12/crm-contract'
import { PRIVATE_COMPANIES, PRIVATE_LOST_REASONS, PRIVATE_PIPELINE_SUGGESTIONS, defaultSettings } from './editions.js'
import { newStageId } from './pipelines.js'
import { crmRepo } from './repo.js'
import { USERS_COLLECTION } from './types.js'

export type ServerlessOwner = { uid: string; email: string; displayName: string }
export type SeedReport = Array<{ companyId: string; created: string[] }>

/**
 * `owner` ausente (só nos testes do emulador): cria as empresas sem administrador; os usuários de teste entram
 * depois por `addServerlessMember`.
 */
export async function seedServerless(db: Firestore, opts: { edition: Edition; owner?: ServerlessOwner; now?: () => Date }): Promise<SeedReport> {
  const now = opts.now ?? (() => new Date())
  const report: SeedReport = []
  if (!opts.owner) return seedCompanies(db, 'primeiro-acesso', now, report, null)
  const { owner } = opts
  if (!/^[A-Za-z0-9]{6,128}$/.test(owner.uid)) throw new Error('uid do dono inválido.')
  const email = owner.email.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('e-mail do dono inválido.')

  // Perfil do dono (campos de permissão: só por aqui, nunca pelo site).
  const profileRef = db.collection(USERS_COLLECTION).doc(owner.uid)
  const profile = await profileRef.get()
  await profileRef.set({
    ...(profile.exists ? {} : { createdAt: now().toISOString() }),
    ...(owner.displayName && !profile.data()?.displayName ? { displayName: owner.displayName } : {}),
    emailExempt: true,
    ...(opts.edition === 'universal' ? { platformAdmin: true } : {}),
  }, { merge: true })
  report.push({ companyId: '(perfil do dono)', created: [profile.exists ? 'perfil atualizado' : 'perfil'] })
  if (opts.edition === 'universal') return report
  return seedCompanies(db, owner.uid, now, report, { ...owner, email })
}

async function seedCompanies(db: Firestore, actorUid: string, now: () => Date, report: SeedReport, owner: ServerlessOwner | null): Promise<SeedReport> {
  for (const [companyId, fixed] of Object.entries(PRIVATE_COMPANIES)) {
    const created: string[] = []
    const repo = crmRepo(db, { uid: actorUid, companyId, role: 'admin' }, now, { maxItemsPerBatch: 3 })
    const companyRef = db.collection('crm_companies').doc(companyId)
    const memberId = owner ? `${companyId}_${owner.uid}` : ''
    const [companySnap, settingsSnap, memberSnap, pipelines] = await Promise.all([
      companyRef.get(),
      db.collection('crm_settings').doc(companyId).get(),
      owner ? db.collection('crm_members').doc(memberId).get() : Promise.resolve({ exists: true }),
      db.collection('crm_pipelines').where('companyId', '==', companyId).limit(1).get(),
    ])
    const w = repo.writer({ trusted: true })
    if (!companySnap.exists) { w.create('crm_companies', { name: fixed.name, adminCount: memberSnap.exists ? 0 : 1 }, { id: companyId }); created.push('empresa') }
    const ownerMember = !memberSnap.exists && owner ? owner : null
    if (!settingsSnap.exists) {
      const { branding: _fixed, ...settings } = defaultSettings(fixed.branding) // marca da privada vem do código
      void _fixed
      w.create('crm_settings', { ...settings, lostReasons: [...(PRIVATE_LOST_REASONS[companyId] ?? [])] }, { id: companyId })
      created.push('configurações')
    }
    if (pipelines.empty) {
      const tpl = PRIVATE_PIPELINE_SUGGESTIONS[companyId]
      w.create('crm_pipelines', { name: tpl.name, stages: tpl.stages.map((st) => ({ id: newStageId(), ...st })), isDefault: true, suggested: false })
      created.push('funil')
    }
    if (ownerMember) {
      w.create('crm_members', { uid: ownerMember.uid, role: 'admin', displayName: ownerMember.displayName, joinedAt: now().toISOString() }, { id: memberId })
      created.push('dono como administrador')
    }
    await w.commit()
    if (ownerMember) {
      const b = db.batch()
      b.set(db.collection('crm_member_emails').doc(memberId), { companyId, uid: ownerMember.uid, email: ownerMember.email })
      // empresa que já existia: soma o dono no contador (a que acabou de nascer já veio com 1)
      if (companySnap.exists) b.update(companyRef, { adminCount: Number(companySnap.data()?.adminCount ?? 0) + 1, adminChange: memberId })
      await b.commit()
    }
    report.push({ companyId, created })
  }
  return report
}

/**
 * Põe uma pessoa na equipe de uma empresa que já existe (como o aceite de convite faria): crm_members + e-mail +
 * contador de administradores. Usado pelo script de usuários do EMULADOR; no projeto real, a pessoa entra por convite.
 */
export async function addServerlessMember(db: Firestore, m: { companyId: string; uid: string; email: string; displayName: string; role: 'admin' | 'gestor' | 'atendente'; now?: () => Date }) {
  const now = m.now ?? (() => new Date())
  const memberId = `${m.companyId}_${m.uid}`
  const companyRef = db.collection('crm_companies').doc(m.companyId)
  const [company, member] = await Promise.all([companyRef.get(), db.collection('crm_members').doc(memberId).get()])
  if (!company.exists) throw new Error(`Empresa ${m.companyId} não existe.`)
  if (member.exists) return false
  const w = crmRepo(db, { uid: m.uid, companyId: m.companyId, role: m.role }, now, { maxItemsPerBatch: 3 }).writer({ trusted: true })
  w.create('crm_members', { uid: m.uid, role: m.role, ...(m.displayName ? { displayName: m.displayName } : {}), joinedAt: now().toISOString() }, { id: memberId })
  await w.commit()
  const b = db.batch()
  b.set(db.collection('crm_member_emails').doc(memberId), { companyId: m.companyId, uid: m.uid, email: m.email.toLowerCase() })
  if (m.role === 'admin') b.update(companyRef, { adminCount: Number(company.data()?.adminCount ?? 0) + 1, adminChange: memberId })
  await b.commit()
  return true
}
