// Testa as regras do Firestore do CRM sem servidor (packages/crm-core/firebase/firestore.rules), papel por papel:
// o que cada um PODE e o que é RECUSADO. Roda no emulador (npm test). Nada aqui toca em projeto real.
import { readFileSync } from 'node:fs'
import { after, before, beforeEach, describe, test } from 'node:test'
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore'

let env: RulesTestEnvironment
const A = 'empresa-a'
const B = 'empresa-b'
const nowSec = () => Math.floor(Date.now() / 1000)

type U = { uid: string; email: string; verified?: boolean; authTime?: number }
const users = {
  admA: { uid: 'admA', email: 'adm@a.test' },
  adm2A: { uid: 'adm2A', email: 'adm2@a.test' },
  gesA: { uid: 'gesA', email: 'ges@a.test' },
  atA: { uid: 'atA', email: 'at@a.test' },
  at2A: { uid: 'at2A', email: 'at2@a.test' },
  admB: { uid: 'admB', email: 'adm@b.test' },
  novo: { uid: 'novo', email: 'novo@a.test' },
  plat: { uid: 'plat', email: 'plat@x.test' },
} satisfies Record<string, U>

function db(u: U, opts: { verified?: boolean; authTime?: number } = {}): Firestore {
  return env.authenticatedContext(u.uid, {
    email: u.email,
    email_verified: opts.verified ?? true,
    auth_time: opts.authTime ?? nowSec(),
  } as Record<string, unknown>).firestore() as unknown as Firestore
}
const old = (u: U) => db(u, { authTime: nowSec() - 3600 }) // login de 1 hora atrás (não é recente)

/** Grava como o site grava: documento + auditoria `{coleção}~{id}~{rev}` no mesmo lote. */
type Op =
  | { kind: 'create'; col: string; id: string; data: Record<string, unknown> }
  | { kind: 'update'; col: string; id: string; patch: Record<string, unknown>; prevRev: number }
  | { kind: 'delete'; col: string; id: string; prevRev: number }
function audit(uid: string, companyId: string, action: string, col: string, id: string) {
  return { companyId, actorUid: uid, action, collection: col, docId: id, before: null, after: null, at: new Date().toISOString(), ts: serverTimestamp() }
}
async function write(fs: Firestore, uid: string, companyId: string, ops: Op[], extra?: (b: ReturnType<typeof writeBatch>) => void) {
  const b = writeBatch(fs)
  for (const op of ops) {
    const ref = doc(fs, op.col, op.id)
    if (op.kind === 'create') {
      const rev = Date.now()
      const at = new Date().toISOString()
      b.set(ref, { companyId, createdAt: at, updatedAt: at, createdBy: uid, ...op.data, rev })
      b.set(doc(fs, 'crm_audit', `${op.col}~${op.id}~${rev}`), audit(uid, companyId, 'create', op.col, op.id))
    } else if (op.kind === 'update') {
      const rev = op.prevRev + 1
      b.update(ref, { ...op.patch, updatedAt: new Date().toISOString(), rev })
      b.set(doc(fs, 'crm_audit', `${op.col}~${op.id}~${rev}`), audit(uid, companyId, 'update', op.col, op.id))
    } else {
      b.delete(ref)
      b.set(doc(fs, 'crm_audit', `${op.col}~${op.id}~${op.prevRev + 1}`), audit(uid, companyId, 'delete', op.col, op.id))
    }
  }
  extra?.(b)
  return b.commit()
}

const base = (cid: string, rev = 1) => ({ companyId: cid, createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z', createdBy: 'admA', rev })

async function seed() {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (ctx) => {
    const fs = ctx.firestore()
    const put = (path: string, data: Record<string, unknown>) => setDoc(doc(fs, path), data)
    for (const u of Object.values(users)) await put(`users/${u.uid}`, { displayName: u.uid, ...(u.uid === 'plat' ? { platformAdmin: true } : {}) })
    await put(`crm_companies/${A}`, { ...base(A), name: 'Empresa A (teste)', adminCount: 1 })
    await put(`crm_companies/${B}`, { ...base(B), name: 'Empresa B (teste)', adminCount: 1 })
    const member = (cid: string, uid: string, role: string) => put(`crm_members/${cid}_${uid}`, { ...base(cid), uid, role, displayName: uid })
    await member(A, 'admA', 'admin')
    await member(A, 'gesA', 'gestor')
    await member(A, 'atA', 'atendente')
    await member(A, 'at2A', 'atendente')
    await member(B, 'admB', 'admin')
    await put(`crm_member_emails/${A}_gesA`, { companyId: A, uid: 'gesA', email: 'ges@a.test' })
    await put(`crm_settings/${A}`, { ...base(A), tags: [], branding: { displayName: 'A', primaryColor: '#111111' } })
    await put('crm_contacts/cAt', { ...base(A), name: 'Contato do atendente (teste)', ownerId: 'atA' })
    await put('crm_contacts/cAt2', { ...base(A), name: 'Contato do outro atendente (teste)', ownerId: 'at2A' })
    await put('crm_contacts/cLivre', { ...base(A), name: 'Contato sem dono (teste)', ownerId: '' })
    await put('crm_contacts/cB', { ...base(B), name: 'Contato da empresa B (teste)', ownerId: '' })
    await put('crm_deals/dAt2', { ...base(A), contactId: 'cAt2', ownerId: 'at2A', title: 't' })
    await put('crm_activities/aAt', { ...base(A), contactId: 'cAt', type: 'nota', text: 'x' })
    await put('crm_activities/aAt2', { ...base(A), contactId: 'cAt2', type: 'nota', text: 'x' })
    await put('crm_tasks/tAt', { ...base(A), title: 't', ownerId: 'atA', status: 'open' })
    await put('crm_tasks/tLivre', { ...base(A), title: 't', ownerId: '', status: 'open' })
    await put('crm_pipelines/p1', { ...base(A), name: 'Funil', stages: [] })
    await put('crm_audit/x~1~1', { companyId: A, actorUid: 'admA', action: 'create', collection: 'crm_contacts', docId: '1', at: 'x', ts: Timestamp.now() })
    const exp = Timestamp.fromMillis(Date.now() + 3 * 86400_000)
    const invite = (code: string, extra: Record<string, unknown> = {}) =>
      put(`crm_invites/${code}`, { ...base(A), email: 'novo@a.test', role: 'atendente', expiresAt: exp.toDate().toISOString(), expiresAtTs: exp, revoked: false, ...extra })
    await invite('convite-valido-0123456789')
    await invite('convite-admin-0123456789ab', { role: 'admin' })
    await invite('convite-vencido-0123456789', { expiresAtTs: Timestamp.fromMillis(Date.now() - 1000) })
    await invite('convite-revogado-012345678', { revoked: true })
  })
}

before(async () => {
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? '').split(':')
  if (!host) throw new Error('Rode com o emulador: npm test')
  env = await initializeTestEnvironment({
    projectId: 'demo-gl12-rules',
    firestore: { host, port: Number(port), rules: readFileSync(new URL('../../../packages/crm-core/firebase/firestore.rules', import.meta.url), 'utf8') },
  })
})
after(async () => { await env?.cleanup() })
beforeEach(seed)

describe('sessão', () => {
  test('anônimo não lê nada', async () => {
    const fs = env.unauthenticatedContext().firestore()
    await assertFails(getDoc(doc(fs, 'crm_contacts/cLivre')))
    await assertFails(getDoc(doc(fs, `crm_members/${A}_admA`)))
  })
  test('e-mail não confirmado é recusado; isento (dono) passa', async () => {
    await assertFails(getDoc(doc(db(users.admA, { verified: false }), 'crm_contacts/cLivre')))
    await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'users/admA'), { emailExempt: true }))
    await assertSucceeds(getDoc(doc(db(users.admA, { verified: false }), 'crm_contacts/cLivre')))
  })
  test('sem perfil (users/{uid}) é recusado', async () => {
    await env.withSecurityRulesDisabled((ctx) => deleteDoc(doc(ctx.firestore(), 'users/gesA')))
    await assertFails(getDoc(doc(db(users.gesA), 'crm_contacts/cLivre')))
  })
  test('"sair de todos os aparelhos": login anterior é recusado, login novo passa', async () => {
    await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'users/gesA'), { sessionsRevokedAt: Timestamp.fromMillis(Date.now() - 60_000) }))
    await assertFails(getDoc(doc(db(users.gesA, { authTime: nowSec() - 120 }), 'crm_contacts/cLivre')))
    await assertSucceeds(getDoc(doc(db(users.gesA), 'crm_contacts/cLivre')))
  })
  test('perfil: só o próprio lê; permissões (isento, admin da plataforma) nunca pelo navegador', async () => {
    await assertSucceeds(getDoc(doc(db(users.gesA), 'users/gesA')))
    await assertFails(getDoc(doc(db(users.gesA), 'users/admA')))
    await assertFails(updateDoc(doc(db(users.gesA), 'users/gesA'), { emailExempt: true }))
    await assertFails(updateDoc(doc(db(users.gesA), 'users/gesA'), { platformAdmin: true }))
    await assertSucceeds(updateDoc(doc(db(users.gesA), 'users/gesA'), { displayName: 'Novo nome' }))
    await assertFails(setDoc(doc(db(users.novo), 'users/outro'), { displayName: 'x' }))
  })
  test('"sair de todos os aparelhos" exige login recente e hora do servidor', async () => {
    await assertFails(updateDoc(doc(old(users.gesA), 'users/gesA'), { sessionsRevokedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(db(users.gesA), 'users/gesA'), { sessionsRevokedAt: Timestamp.fromMillis(Date.now() - 86400_000) }))
    await assertSucceeds(updateDoc(doc(db(users.gesA), 'users/gesA'), { sessionsRevokedAt: serverTimestamp() }))
  })
})

describe('escopo por empresa', () => {
  test('membro lê a própria empresa; nunca a outra', async () => {
    await assertSucceeds(getDoc(doc(db(users.gesA), 'crm_contacts/cLivre')))
    await assertFails(getDoc(doc(db(users.gesA), 'crm_contacts/cB')))
    await assertFails(getDocs(query(collection(db(users.gesA), 'crm_contacts'), where('companyId', '==', B))))
    await assertSucceeds(getDocs(query(collection(db(users.gesA), 'crm_contacts'), where('companyId', '==', A))))
  })
  test('não grava em outra empresa, nem com auditoria', async () => {
    await assertFails(write(db(users.admA), 'admA', B, [{ kind: 'create', col: 'crm_contacts', id: 'n1', data: { name: 'x', ownerId: '' } }]))
  })
})

describe('atendente', () => {
  test('lista só com o filtro "meus ou sem dono"', async () => {
    const fs = db(users.atA)
    await assertSucceeds(getDocs(query(collection(fs, 'crm_contacts'), where('companyId', '==', A), where('ownerId', 'in', ['atA', '']))))
    await assertFails(getDocs(query(collection(fs, 'crm_contacts'), where('companyId', '==', A))))
    await assertSucceeds(getDoc(doc(fs, 'crm_contacts/cAt')))
    await assertSucceeds(getDoc(doc(fs, 'crm_contacts/cLivre')))
    await assertFails(getDoc(doc(fs, 'crm_contacts/cAt2')))
    await assertFails(getDoc(doc(fs, 'crm_deals/dAt2')))
  })
  test('histórico: vê o dos contatos dele, não o dos outros', async () => {
    const fs = db(users.atA)
    await assertSucceeds(getDocs(query(collection(fs, 'crm_activities'), where('companyId', '==', A), where('contactId', '==', 'cAt'))))
    await assertFails(getDocs(query(collection(fs, 'crm_activities'), where('companyId', '==', A), where('contactId', '==', 'cAt2'))))
  })
  test('cria só para si', async () => {
    const fs = db(users.atA)
    await assertFails(write(fs, 'atA', A, [{ kind: 'create', col: 'crm_contacts', id: 'n1', data: { name: 'x', ownerId: 'at2A' } }]))
    await assertFails(write(fs, 'atA', A, [{ kind: 'create', col: 'crm_contacts', id: 'n2', data: { name: 'x', ownerId: '' } }]))
    await assertSucceeds(write(fs, 'atA', A, [{ kind: 'create', col: 'crm_contacts', id: 'n3', data: { name: 'x', ownerId: 'atA' } }]))
  })
  test('assume para si, mas não passa para outro nem mexe no dos outros', async () => {
    const fs = db(users.atA)
    await assertSucceeds(write(fs, 'atA', A, [{ kind: 'update', col: 'crm_contacts', id: 'cLivre', patch: { ownerId: 'atA' }, prevRev: 1 }]))
    await assertFails(write(fs, 'atA', A, [{ kind: 'update', col: 'crm_contacts', id: 'cAt', patch: { ownerId: 'at2A' }, prevRev: 1 }]))
    await assertFails(write(fs, 'atA', A, [{ kind: 'update', col: 'crm_contacts', id: 'cAt2', patch: { name: 'y' }, prevRev: 1 }]))
  })
  test('negócio só em contato que ele vê', async () => {
    const fs = db(users.atA)
    await assertFails(write(fs, 'atA', A, [{ kind: 'create', col: 'crm_deals', id: 'd1', data: { contactId: 'cAt2', ownerId: 'atA', title: 't' } }]))
    await assertSucceeds(write(fs, 'atA', A, [{ kind: 'create', col: 'crm_deals', id: 'd2', data: { contactId: 'cAt', ownerId: 'atA', title: 't' } }]))
  })
  test('tarefa: apaga a própria; não apaga a sem dono; não liga a contato alheio', async () => {
    const fs = db(users.atA)
    await assertSucceeds(write(fs, 'atA', A, [{ kind: 'delete', col: 'crm_tasks', id: 'tAt', prevRev: 1 }]))
    await assertFails(write(fs, 'atA', A, [{ kind: 'delete', col: 'crm_tasks', id: 'tLivre', prevRev: 1 }]))
    await assertFails(write(fs, 'atA', A, [{ kind: 'create', col: 'crm_tasks', id: 't9', data: { title: 't', ownerId: 'atA', contactId: 'cAt2', status: 'open' } }]))
  })
  test('não altera funil nem origem; não lê auditoria, convites nem e-mails da equipe', async () => {
    const fs = db(users.atA)
    await assertFails(write(fs, 'atA', A, [{ kind: 'update', col: 'crm_pipelines', id: 'p1', patch: { name: 'x' }, prevRev: 1 }]))
    await assertFails(write(fs, 'atA', A, [{ kind: 'create', col: 'crm_content_sources', id: 's1', data: { name: 'x' } }]))
    await assertFails(getDocs(query(collection(fs, 'crm_audit'), where('companyId', '==', A))))
    await assertFails(getDocs(query(collection(fs, 'crm_invites'), where('companyId', '==', A))))
    await assertFails(getDocs(query(collection(fs, 'crm_member_emails'), where('companyId', '==', A))))
    await assertSucceeds(getDocs(query(collection(fs, 'crm_members'), where('companyId', '==', A))))
  })
})

describe('responsável e papéis', () => {
  test('responsável precisa ser da equipe (ou vazio)', async () => {
    const fs = db(users.gesA)
    await assertFails(write(fs, 'gesA', A, [{ kind: 'create', col: 'crm_contacts', id: 'n1', data: { name: 'x', ownerId: 'admB' } }]))
    await assertSucceeds(write(fs, 'gesA', A, [{ kind: 'create', col: 'crm_contacts', id: 'n2', data: { name: 'x', ownerId: 'atA' } }]))
    await assertSucceeds(write(fs, 'gesA', A, [{ kind: 'create', col: 'crm_contacts', id: 'n3', data: { name: 'x', ownerId: '' } }]))
  })
  test('gestor: não altera funil nem configurações; cadastra origem; não apaga contato', async () => {
    const fs = db(users.gesA)
    await assertFails(write(fs, 'gesA', A, [{ kind: 'update', col: 'crm_pipelines', id: 'p1', patch: { name: 'x' }, prevRev: 1 }]))
    await assertFails(write(fs, 'gesA', A, [{ kind: 'update', col: 'crm_settings', id: A, patch: { tags: ['x'] }, prevRev: 1 }]))
    await assertSucceeds(write(fs, 'gesA', A, [{ kind: 'create', col: 'crm_content_sources', id: 's1', data: { name: 'x' } }]))
    await assertFails(write(fs, 'gesA', A, [{ kind: 'delete', col: 'crm_contacts', id: 'cLivre', prevRev: 1 }]))
  })
  test('admin: apagar contato exige login recente', async () => {
    await assertFails(write(old(users.admA), 'admA', A, [{ kind: 'delete', col: 'crm_contacts', id: 'cLivre', prevRev: 1 }]))
    await assertSucceeds(write(db(users.admA), 'admA', A, [{ kind: 'delete', col: 'crm_contacts', id: 'cLivre', prevRev: 1 }]))
  })
  test('admin: marca exige login recente; o resto das configurações não', async () => {
    await assertFails(write(old(users.admA), 'admA', A, [{ kind: 'update', col: 'crm_settings', id: A, patch: { branding: { displayName: 'B', primaryColor: '#222222' } }, prevRev: 1 }]))
    await assertSucceeds(write(old(users.admA), 'admA', A, [{ kind: 'update', col: 'crm_settings', id: A, patch: { tags: ['x'] }, prevRev: 1 }]))
  })
})

describe('auditoria amarrada', () => {
  test('gravação sem auditoria é recusada', async () => {
    const fs = db(users.gesA)
    await assertFails(setDoc(doc(fs, 'crm_contacts/n1'), { ...base(A, Date.now()), createdBy: 'gesA', name: 'x', ownerId: '' }))
    await assertFails(updateDoc(doc(fs, 'crm_contacts/cLivre'), { name: 'y', rev: 2 }))
    await assertFails(deleteDoc(doc(db(users.admA), 'crm_contacts/cLivre')))
  })
  test('versão velha (rev) é recusada: duas pessoas não se atropelam', async () => {
    await assertSucceeds(write(db(users.gesA), 'gesA', A, [{ kind: 'update', col: 'crm_contacts', id: 'cLivre', patch: { name: 'y' }, prevRev: 1 }]))
    await assertFails(write(db(users.admA), 'admA', A, [{ kind: 'update', col: 'crm_contacts', id: 'cLivre', patch: { name: 'z' }, prevRev: 1 }]))
  })
  test('não troca empresa, criação nem autor do registro', async () => {
    const fs = db(users.admA)
    await assertFails(write(fs, 'admA', A, [{ kind: 'update', col: 'crm_contacts', id: 'cLivre', patch: { companyId: B }, prevRev: 1 }]))
    await assertFails(write(fs, 'admA', A, [{ kind: 'update', col: 'crm_contacts', id: 'cLivre', patch: { createdBy: 'gesA' }, prevRev: 1 }]))
  })
  test('auditoria em nome de outra pessoa, com hora do navegador ou sem gravação real é recusada', async () => {
    const fs = db(users.gesA)
    const rev = Date.now()
    const contact = { ...base(A, rev), createdBy: 'gesA', name: 'x', ownerId: '' }
    const b1 = writeBatch(fs)
    b1.set(doc(fs, 'crm_contacts/n1'), contact)
    b1.set(doc(fs, `crm_audit/crm_contacts~n1~${rev}`), { ...audit('admA', A, 'create', 'crm_contacts', 'n1') })
    await assertFails(b1.commit())
    const b2 = writeBatch(fs)
    b2.set(doc(fs, 'crm_contacts/n1'), contact)
    b2.set(doc(fs, `crm_audit/crm_contacts~n1~${rev}`), { ...audit('gesA', A, 'create', 'crm_contacts', 'n1'), ts: Timestamp.fromMillis(Date.now() - 86400_000) })
    await assertFails(b2.commit())
    await assertFails(setDoc(doc(fs, 'crm_audit/crm_contacts~cLivre~1'), audit('gesA', A, 'update', 'crm_contacts', 'cLivre')))
    await assertFails(setDoc(doc(fs, 'crm_audit/crm_contacts~cLivre~2'), audit('gesA', A, 'update', 'crm_contacts', 'cLivre')))
  })
  test('auditoria: só o admin lê; ninguém altera nem apaga', async () => {
    await assertSucceeds(getDocs(query(collection(db(users.admA), 'crm_audit'), where('companyId', '==', A))))
    await assertFails(getDocs(query(collection(db(users.gesA), 'crm_audit'), where('companyId', '==', A))))
    await assertFails(updateDoc(doc(db(users.admA), 'crm_audit/x~1~1'), { action: 'delete' }))
    await assertFails(deleteDoc(doc(db(users.admA), 'crm_audit/x~1~1')))
  })
  test('auditoria livre (exportação, importação, sair dos aparelhos): só membro da empresa', async () => {
    const row = (uid: string, cid: string) => ({ ...audit(uid, cid, 'create', 'crm_exports', 'cLivre') })
    await assertSucceeds(setDoc(doc(db(users.gesA), 'crm_audit/free~0123456789abcdef01'), row('gesA', A)))
    await assertFails(setDoc(doc(db(users.admB), 'crm_audit/free~0123456789abcdef02'), row('admB', A)))
    await assertFails(setDoc(doc(db(users.gesA), 'crm_audit/free~0123456789abcdef03'), { ...row('gesA', A), collection: 'crm_contacts' }))
  })
})

describe('convites e equipe', () => {
  const inviteData = (role = 'atendente') => {
    const exp = Timestamp.fromMillis(Date.now() + 7 * 86400_000)
    return { email: 'alguem@a.test', role, expiresAt: exp.toDate().toISOString(), expiresAtTs: exp, revoked: false }
  }
  test('convidar: só admin, com login recente', async () => {
    const op = (id: string): Op => ({ kind: 'create', col: 'crm_invites', id, data: inviteData() })
    await assertFails(write(db(users.gesA), 'gesA', A, [op('codigo-aleatorio-000000001')]))
    await assertFails(write(old(users.admA), 'admA', A, [op('codigo-aleatorio-000000002')]))
    await assertSucceeds(write(db(users.admA), 'admA', A, [op('codigo-aleatorio-000000003')]))
    await assertFails(write(db(users.admA), 'admA', A, [op('curto')]))
  })
  test('qualquer pessoa logada abre um convite pelo código; só o admin lista', async () => {
    await assertSucceeds(getDoc(doc(db(users.novo), 'crm_invites/convite-valido-0123456789')))
    await assertSucceeds(getDocs(query(collection(db(users.admA), 'crm_invites'), where('companyId', '==', A))))
    await assertFails(getDocs(query(collection(db(users.gesA), 'crm_invites'), where('companyId', '==', A))))
    await assertFails(getDocs(query(collection(db(users.novo), 'crm_invites'), where('companyId', '==', A))))
  })

  /** Aceite como o site faz: membro + e-mail + convite marcado (+ contador se for admin), com auditoria. */
  async function accept(u: U, code: string, role: string, opts: { authTime?: number; verified?: boolean; companyCount?: number } = {}) {
    const fs = db(u, opts)
    const mid = `${A}_${u.uid}`
    const extra = (b: ReturnType<typeof writeBatch>) => {
      b.set(doc(fs, 'crm_member_emails', mid), { companyId: A, uid: u.uid, email: u.email })
      if (role === 'admin') b.update(doc(fs, 'crm_companies', A), { adminCount: opts.companyCount ?? 2, adminChange: mid })
    }
    return write(fs, u.uid, A, [
      { kind: 'create', col: 'crm_members', id: mid, data: { uid: u.uid, role, displayName: 'Novo', joinedAt: new Date().toISOString(), inviteCode: code } },
      { kind: 'update', col: 'crm_invites', id: code, patch: { acceptedBy: u.uid, acceptedAt: new Date().toISOString() }, prevRev: 1 },
    ], extra)
  }
  test('aceitar: e-mail certo e convite válido entra; uma vez só', async () => {
    await assertSucceeds(accept(users.novo, 'convite-valido-0123456789', 'atendente'))
    await assertSucceeds(getDoc(doc(db(users.novo), 'crm_contacts/cLivre')))
    await env.withSecurityRulesDisabled((ctx) => deleteDoc(doc(ctx.firestore(), `crm_members/${A}_novo`)))
    await assertFails(accept(users.novo, 'convite-valido-0123456789', 'atendente'))
  })
  test('aceitar: e-mail de outra pessoa, papel trocado, vencido, revogado ou e-mail não confirmado é recusado', async () => {
    await assertFails(accept({ uid: 'intruso', email: 'intruso@x.test' }, 'convite-valido-0123456789', 'atendente'))
    await assertFails(accept(users.novo, 'convite-valido-0123456789', 'admin'))
    await assertFails(accept(users.novo, 'convite-vencido-0123456789', 'atendente'))
    await assertFails(accept(users.novo, 'convite-revogado-012345678', 'atendente'))
    await assertFails(accept(users.novo, 'convite-valido-0123456789', 'atendente', { verified: false }))
  })
  test('aceitar convite de admin: só com o contador de administradores certo', async () => {
    await assertFails(accept(users.novo, 'convite-admin-0123456789ab', 'admin', { companyCount: 5 }))
    await assertSucceeds(accept(users.novo, 'convite-admin-0123456789ab', 'admin', { companyCount: 2 }))
  })
  test('revogar: só admin; convite revogado não volta', async () => {
    const op = (): Op => ({ kind: 'update', col: 'crm_invites', id: 'convite-valido-0123456789', patch: { revoked: true, revokedAt: new Date().toISOString(), revokedBy: 'gesA' }, prevRev: 1 })
    await assertFails(write(db(users.gesA), 'gesA', A, [op()]))
    await assertSucceeds(write(db(users.admA), 'admA', A, [{ ...op(), patch: { revoked: true, revokedAt: new Date().toISOString(), revokedBy: 'admA' } } as Op]))
  })

  const roleChange = (fs: Firestore, uid: string, mid: string, role: string, count: number | null) =>
    write(fs, uid, A, [{ kind: 'update', col: 'crm_members', id: mid, patch: { role }, prevRev: 1 }], (b) => {
      if (count !== null) b.update(doc(fs, 'crm_companies', A), { adminCount: count, adminChange: mid })
    })
  test('mudar papel: só admin, com login recente', async () => {
    await assertFails(roleChange(db(users.gesA), 'gesA', `${A}_atA`, 'gestor', null))
    await assertFails(roleChange(old(users.admA), 'admA', `${A}_atA`, 'gestor', null))
    await assertSucceeds(roleChange(db(users.admA), 'admA', `${A}_atA`, 'gestor', null))
  })
  test('nunca fica sem administrador; contador tem de bater', async () => {
    // único admin se rebaixando: contador iria a 0
    await assertFails(roleChange(db(users.admA), 'admA', `${A}_admA`, 'gestor', 0))
    await assertFails(roleChange(db(users.admA), 'admA', `${A}_admA`, 'gestor', null))
    // promover sem mexer no contador, ou com o número errado
    await assertFails(roleChange(db(users.admA), 'admA', `${A}_gesA`, 'admin', null))
    await assertFails(roleChange(db(users.admA), 'admA', `${A}_gesA`, 'admin', 3))
    await assertSucceeds(roleChange(db(users.admA), 'admA', `${A}_gesA`, 'admin', 2))
  })
  test('contador sozinho (sem mudança de papel) é recusado', async () => {
    await assertFails(updateDoc(doc(db(users.admA), `crm_companies/${A}`), { adminCount: 5, adminChange: `${A}_gesA` }))
  })
  test('remover membro: só admin, com login recente', async () => {
    const rm = (fs: Firestore, uid: string) => write(fs, uid, A, [{ kind: 'delete', col: 'crm_members', id: `${A}_atA`, prevRev: 1 }])
    await assertFails(rm(db(users.gesA), 'gesA'))
    await assertFails(rm(old(users.admA), 'admA'))
    await assertSucceeds(rm(db(users.admA), 'admA'))
    await assertFails(getDoc(doc(db(users.atA), 'crm_contacts/cAt')))
  })
  test('e-mails da equipe: só admin lê', async () => {
    await assertSucceeds(getDocs(query(collection(db(users.admA), 'crm_member_emails'), where('companyId', '==', A))))
    await assertFails(getDocs(query(collection(db(users.gesA), 'crm_member_emails'), where('companyId', '==', A))))
  })
  test('ninguém se coloca na equipe sem convite', async () => {
    const fs = db(users.novo)
    await assertFails(write(fs, 'novo', A, [{ kind: 'create', col: 'crm_members', id: `${A}_novo`, data: { uid: 'novo', role: 'admin', inviteCode: 'inexistente-0000000000000' } }]))
  })
})

describe('plataforma (edição universal)', () => {
  test('só o admin da plataforma cria empresa, com login recente; ele não vira membro', async () => {
    const op = (cid: string): Op => ({ kind: 'create', col: 'crm_companies', id: cid, data: { name: 'Nova (teste)', adminCount: 0 } })
    await assertFails(write(db(users.admA), 'admA', 'nova-1', [op('nova-1')]))
    await assertFails(write(old(users.plat), 'plat', 'nova-2', [op('nova-2')]))
    await assertSucceeds(write(db(users.plat), 'plat', 'nova-3', [op('nova-3')]))
    await assertSucceeds(write(db(users.plat), 'plat', 'nova-3', [{ kind: 'create', col: 'crm_settings', id: 'nova-3', data: { tags: [] } }]))
    await assertSucceeds(write(db(users.plat), 'plat', 'nova-3', [{ kind: 'create', col: 'crm_invites', id: 'convite-primeiro-admin-01', data: { ...inviteData('admin') } }]))
    await assertFails(getDoc(doc(db(users.plat), 'crm_contacts/cLivre')))
  })
  function inviteData(role: string) {
    const exp = Timestamp.fromMillis(Date.now() + 7 * 86400_000)
    return { email: 'dono@nova.test', role, expiresAt: exp.toDate().toISOString(), expiresAtTs: exp, revoked: false }
  }
})
