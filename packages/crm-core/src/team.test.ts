// Sessão, configurações, equipe, convites, auditoria e criação de empresa (universal), pela API HTTP no emulador.
import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { PRIVATE_COMPANIES } from './editions.js'
import { seedPrivateCompanies } from './platform.js'
import { parseSettingsPatch } from './validate.js'
import { auditText, db, installIndexGuard, seedUser, startTestServer, testClock, tokenFor, wipeEmulator } from './test/helpers.js'

installIndexGuard()
type Res = { status: number; body: any; headers: Headers } // eslint-disable-line @typescript-eslint/no-explicit-any
type Call = (method: string, path: string, body?: unknown) => Promise<Res>
type Server = Awaited<ReturnType<typeof startTestServer>>
let uni: Server, priv: Server
const clock = testClock('2026-12-17T12:00:00.000Z')
let adm: Call, ges: Call, at1: Call

before(async () => {
  await wipeEmulator()
  await db.collection('crm_companies').doc('e-a').set({ companyId: 'e-a', name: 'Empresa A Teste' })
  await seedUser('adm', { 'e-a': 'admin' }); await seedUser('ges', { 'e-a': 'gestor' }); await seedUser('at1', { 'e-a': 'atendente' })
  await seedUser('plat', {})
  uni = await startTestServer({ edition: 'universal', now: clock.now, platformAdminUids: ['plat'], emailVerificationExemptUids: ['isento'] })
  priv = await startTestServer({ edition: 'privado', now: clock.now })
  adm = uni.as('adm'); ges = uni.as('ges'); at1 = uni.as('at1')
})

test('sem token → 401; token inválido → 401', async () => {
  assert.equal((await uni.call(null, 'GET', '/session')).status, 401)
  assert.equal((await uni.call('lixo', 'GET', '/session')).status, 401)
})

test('sessão (universal): edição, usuário, empresas com papel e marca; isPlatformAdmin; sem empresa → rotas de empresa 403', async () => {
  const s = (await adm('GET', '/session')).body
  assert.equal(s.edition, 'universal')
  assert.equal(s.user.uid, 'adm')
  assert.equal(s.isPlatformAdmin, false)
  assert.deepEqual(s.companies, [{ id: 'e-a', name: 'Empresa A Teste', role: 'admin', branding: { displayName: 'Empresa A Teste', primaryColor: '#2563EB' } }])
  const novo = await uni.call(tokenFor('ninguem'), 'GET', '/session') // sem documento em users
  assert.equal(novo.status, 200)
  assert.deepEqual(novo.body.companies, [])
  assert.equal((await uni.call(tokenFor('ninguem'), 'GET', '/contacts')).status, 403)
  assert.equal((await uni.as('plat')('GET', '/session')).body.isPlatformAdmin, true)
})

test('sessão (privado): marca fixa por empresa; empresa fora da lista fixa é ignorada; formato antigo de users funciona', async () => {
  await seedPrivateCompanies(db, { now: clock.now() })
  await db.collection('users').doc('dono').set({ email: 'dono@teste.invalid', companyIds: ['gl12-studios', 'surgilar', 'intrusa'], role: 'admin' }) // formato antigo
  const s = (await priv.as('dono')('GET', '/session')).body
  assert.equal(s.edition, 'privado')
  assert.equal(s.isPlatformAdmin, undefined)
  assert.deepEqual(s.companies.map((c: { id: string }) => c.id), ['gl12-studios', 'surgilar'])
  assert.deepEqual(s.companies[0].branding, PRIVATE_COMPANIES['gl12-studios'].branding)
  assert.equal(s.companies[1].branding.primaryColor, '#B8892D')
  assert.equal(s.companies[1].role, 'admin')
  assert.equal((await priv.as('dono', 'intrusa')('GET', '/contacts')).status, 403)
  assert.equal((await priv.as('dono', 'surgilar')('GET', '/pipelines')).body.items[0].suggested, false) // funil aprovado pelo dono (17/12/2026)
  // marca é somente leitura na privada
  assert.equal((await priv.as('dono', 'surgilar')('PATCH', '/settings', { branding: { primaryColor: '#000000' } })).status, 400)
  assert.equal((await priv.as('dono', 'surgilar')('PATCH', '/settings', { tags: ['Móveis'] })).body.branding.primaryColor, '#B8892D')
  // plataforma não existe na privada
  assert.equal((await priv.as('dono')('POST', '/platform/companies', { name: 'X', firstAdminEmail: 'a@b.co', pipelineTemplate: 'vazio' })).status, 404)
})

test('seed da privada é idempotente e não cria contato/negócio', async () => {
  const again = await seedPrivateCompanies(db, { now: clock.now() })
  assert.ok(again.every((r) => r.created.length === 0))
  for (const id of Object.keys(PRIVATE_COMPANIES)) {
    assert.equal((await db.collection('crm_pipelines').where('companyId', '==', id).get()).size, 1)
    assert.equal((await db.collection('crm_contacts').where('companyId', '==', id).get()).size, 0)
    assert.equal((await db.collection('crm_deals').where('companyId', '==', id).get()).size, 0)
  }
  const consulting = (await db.collection('crm_pipelines').where('companyId', '==', 'gl12-consulting').get()).docs[0].data()
  assert.deepEqual(consulting.stages.map((s: { name: string }) => s.name), ['Novo contato', 'Diagnóstico agendado', 'Diagnóstico feito', 'Proposta enviada', 'Negociação', 'Contrato enviado', 'Fechado', 'Perdido'])
  assert.equal(consulting.suggested, false)
})

test('configurações: todos leem; só admin altera; validação (hex, https, números); etiquetas normalizadas', async () => {
  const s = await at1('GET', '/settings')
  assert.equal(s.status, 200)
  assert.deepEqual(s.body, { tags: [], lostReasons: [], hideValuesFromAtendente: false, defaultStaleDays: 3, branding: { displayName: 'Empresa A Teste', primaryColor: '#2563EB' } })
  assert.equal((await ges('PATCH', '/settings', { tags: ['x'] })).status, 403)
  for (const bad of [{ branding: { primaryColor: 'azul' } }, { branding: { logoUrl: 'http://inseguro.invalid/logo.png' } }, { branding: { logoUrl: 'javascript:alert(1)' } }, { defaultStaleDays: 0 }, { tags: 'vip' }, { lostReasons: [''] }, { hideValuesFromAtendente: 'sim' }, { outroCampo: 1 }])
    assert.equal((await adm('PATCH', '/settings', bad)).status, 400, JSON.stringify(bad))
  const r = await adm('PATCH', '/settings', { tags: ['Cliente VIP', 'cliente vip', 'Móveis'], lostReasons: ['Preço', 'preço', 'Sem retorno'], defaultStaleDays: 5, branding: { displayName: 'Marca A', primaryColor: '#aabbcc', logoUrl: 'https://cdn.exemplo.invalid/logo.png' } })
  assert.equal(r.status, 200)
  assert.deepEqual(r.body.tags, ['cliente vip', 'moveis'])
  assert.deepEqual(r.body.lostReasons, ['Preço', 'Sem retorno'])
  assert.deepEqual(r.body.branding, { displayName: 'Marca A', primaryColor: '#AABBCC', logoUrl: 'https://cdn.exemplo.invalid/logo.png' })
  assert.equal((await adm('PATCH', '/settings', { branding: { logoUrl: '' } })).body.branding.logoUrl, undefined)
  assert.equal((await adm('GET', '/session')).body.companies[0].branding.displayName, 'Marca A')
})

test('equipe: listar; mudar papel e remover só admin; nunca deixa a empresa sem admin; formato antigo migra', async () => {
  const m = (await ges('GET', '/members')).body.items
  assert.deepEqual(m.map((x: { uid: string }) => x.uid).sort(), ['adm', 'at1', 'ges'])
  assert.equal(m.find((x: { uid: string }) => x.uid === 'ges').role, 'gestor')
  assert.equal(m.find((x: { uid: string }) => x.uid === 'at1').email, 'at1@teste.invalid')
  // atendente: uid + nome + papel (v1.6, aba Equipe só leitura), sem e-mail nem data de entrada
  const doAtendente = await at1('GET', '/members')
  assert.equal(doAtendente.status, 200)
  assert.deepEqual(doAtendente.body.items.map((x: object) => Object.keys(x).sort()), [['displayName', 'role', 'uid'], ['displayName', 'role', 'uid'], ['displayName', 'role', 'uid']])
  assert.equal(JSON.stringify(doAtendente.body).includes('@teste.invalid'), false)
  assert.deepEqual(doAtendente.body.items.find((x: { uid: string }) => x.uid === 'ges'), { uid: 'ges', displayName: 'ges Teste', role: 'gestor' })
  assert.deepEqual(
    Object.fromEntries(doAtendente.body.items.map((x: { uid: string; role: string }) => [x.uid, x.role])),
    { adm: 'admin', ges: 'gestor', at1: 'atendente' },
  )
  // e as ações de equipe continuam fechadas para o atendente
  assert.equal((await at1('PATCH', '/members/ges', { role: 'atendente' })).status, 403)
  assert.equal((await at1('PATCH', '/members/at1', { role: 'admin' })).status, 403)
  assert.equal((await at1('DELETE', '/members/ges')).status, 403)
  assert.equal((await at1('POST', '/members/invite', { email: 'pelo.atendente@teste.invalid', role: 'atendente' })).status, 403)
  assert.equal((await at1('GET', '/invites')).status, 403)
  assert.equal((await at1('DELETE', '/invites/qualquer')).status, 403)
  assert.equal((await db.collection('users').doc('ges').get()).data()!.companyRoles['e-a'], 'gestor')
  assert.equal((await ges('PATCH', '/members/at1', { role: 'gestor' })).status, 403)
  assert.equal((await adm('PATCH', '/members/at1', { role: 'dono' })).status, 400)
  assert.equal((await adm('PATCH', '/members/fulano', { role: 'gestor' })).status, 404)
  assert.equal((await adm('PATCH', '/members/adm', { role: 'gestor' })).status, 409) // único admin
  assert.equal((await adm('DELETE', '/members/adm')).status, 409)
  // usuário no formato antigo em duas empresas: promover em uma não muda a outra
  await db.collection('users').doc('legado').set({ email: 'legado@teste.invalid', companyIds: ['e-a', 'e-outra'], role: 'atendente' })
  const p = await adm('PATCH', '/members/legado', { role: 'admin' })
  assert.equal(p.status, 200)
  assert.equal(p.body.role, 'admin')
  const legado = (await db.collection('users').doc('legado').get()).data()!
  assert.deepEqual(legado.companyRoles, { 'e-a': 'admin', 'e-outra': 'atendente' })
  assert.equal(legado.role, undefined)
  // agora há 2 admins: dá para rebaixar um e remover o outro
  assert.equal((await adm('PATCH', '/members/legado', { role: 'gestor' })).status, 200)
  assert.equal((await uni.as('legado', 'e-a')('GET', '/members')).status, 200)
  assert.equal((await adm('DELETE', '/members/legado')).status, 204)
  assert.equal((await uni.as('legado', 'e-a')('GET', '/members')).status, 403)
  assert.equal((await uni.as('legado', 'e-outra')('GET', '/settings')).status, 200) // continua na outra empresa
  const audit = await auditText('e-a')
  assert.equal(audit.includes('legado@teste.invalid'), false)
})

test('convites: só admin; código forte; duplicado/membro → 409; aceitar exige o MESMO e-mail; reuso/revogado/expirado → 410', async () => {
  assert.equal((await ges('POST', '/members/invite', { email: 'novo@teste.invalid', role: 'atendente' })).status, 403)
  assert.equal((await adm('POST', '/members/invite', { email: 'sem-arroba', role: 'atendente' })).status, 400)
  assert.equal((await adm('POST', '/members/invite', { email: 'ges@teste.invalid', role: 'atendente' })).status, 409) // já é membro
  const inv = await adm('POST', '/members/invite', { email: 'Novo@Teste.invalid', role: 'atendente' })
  assert.equal(inv.status, 201)
  assert.equal(inv.body.email, 'novo@teste.invalid')
  assert.match(inv.body.code, /^[A-Za-z0-9_-]{32}$/)
  assert.equal(inv.body.expiresAt, new Date(clock.now().getTime() + 7 * 86_400_000).toISOString())
  const dup = await adm('POST', '/members/invite', { email: 'novo@teste.invalid', role: 'gestor' })
  assert.equal(dup.status, 409); assert.equal(dup.body.duplicateOf, inv.body.id)
  assert.equal((await ges('GET', '/invites')).status, 403)
  assert.equal((await adm('GET', '/invites')).body.items[0].code, inv.body.code)
  const accept = (uid: string, code: string, extra = {}) => uni.call(tokenFor(uid, extra), 'POST', `/invites/${code}/accept`)
  assert.equal((await accept('intruso', inv.body.code)).status, 403) // e-mail diferente
  const naoVerificado = await accept('novo', inv.body.code, { email: 'novo@teste.invalid', email_verified: false })
  assert.equal(naoVerificado.status, 403) // e-mail não verificado (uid não isento)
  assert.match(naoVerificado.body.error, /Confirme o seu e-mail/)
  // uid isento (o dono, por EMAIL_VERIFICATION_EXEMPT_UIDS) aceita sem e-mail verificado
  const invIsento = (await adm('POST', '/members/invite', { email: 'isento@teste.invalid', role: 'gestor' })).body
  assert.equal((await accept('isento', invIsento.code, { email: 'isento@teste.invalid', email_verified: false })).status, 200)
  assert.equal((await accept('novo', 'codigoQueNaoExiste12345678')).status, 404)
  const ok = await accept('novo', inv.body.code, { email: 'novo@teste.invalid' })
  assert.equal(ok.status, 200)
  assert.deepEqual(ok.body, { companyId: 'e-a', role: 'atendente' })
  assert.equal((await uni.call(tokenFor('novo', { email: 'novo@teste.invalid' }), 'GET', '/session')).body.companies[0].role, 'atendente')
  assert.equal((await accept('novo', inv.body.code, { email: 'novo@teste.invalid' })).status, 410) // reuso
  assert.equal((await adm('DELETE', `/invites/${inv.body.id}`)).status, 409) // aceito não se revoga
  // revogado
  const r2 = (await adm('POST', '/members/invite', { email: 'outro@teste.invalid', role: 'gestor' })).body
  assert.equal((await adm('DELETE', `/invites/${r2.id}`)).status, 204)
  assert.equal((await accept('outro', r2.code, { email: 'outro@teste.invalid' })).status, 410)
  // expirado
  const r3 = (await adm('POST', '/members/invite', { email: 'tarde@teste.invalid', role: 'gestor' })).body
  clock.advanceDays(8)
  assert.equal((await accept('tarde', r3.code, { email: 'tarde@teste.invalid' })).status, 410)
  clock.set('2026-12-17T12:00:00.000Z')
  // auditoria não guarda e-mail nem código do convite
  const audit = await auditText('e-a')
  for (const s of ['novo@teste.invalid', inv.body.code, r2.code]) assert.equal(audit.includes(s), false, `auditoria vazou: ${s}`)
})

test('convite aceito ao mesmo tempo (vários cliques e duas contas com o mesmo e-mail): só um vence', async () => {
  const inv = (await adm('POST', '/members/invite', { email: 'simultaneo@teste.invalid', role: 'atendente' })).body
  const token = (uid: string) => tokenFor(uid, { email: 'simultaneo@teste.invalid' })
  const tentativas = ['sim1', 'sim2', 'sim1', 'sim2', 'sim1', 'sim2']
  const res = await Promise.all(tentativas.map((uid) => uni.call(token(uid), 'POST', `/invites/${inv.code}/accept`)))
  const ok = res.map((r, i) => [r.status, tentativas[i]] as const).filter(([st]) => st === 200)
  assert.equal(ok.length, 1, `respostas: ${res.map((r) => r.status).join(',')}`)
  for (const r of res) assert.ok([200, 409, 410].includes(r.status), `status inesperado ${r.status}: ${JSON.stringify(r.body)}`)
  const vencedor = ok[0][1]
  const perdedor = vencedor === 'sim1' ? 'sim2' : 'sim1'
  const convite = (await db.collection('crm_invites').doc(inv.id).get()).data()!
  assert.equal(convite.acceptedBy, vencedor)
  assert.equal((await db.collection('users').doc(vencedor).get()).data()!.companyRoles['e-a'], 'atendente')
  assert.equal((await db.collection('users').doc(perdedor).get()).data()?.companyRoles?.['e-a'], undefined)
  const linhas = (await db.collection('crm_audit').where('companyId', '==', 'e-a').get()).docs.map((d) => d.data()).filter((a) => a.docId === inv.id && a.action === 'update')
  assert.equal(linhas.length, 1, 'uma única linha de aceite na auditoria')
})

test('aceitar convite com "Seu nome": validado, gravado na equipe e no Auth; atendente vê e-mail mascarado de quem não tem nome', async () => {
  const nomes: Array<[string, string]> = []
  const s = await startTestServer({ edition: 'universal', now: clock.now, updateDisplayName: async (uid, name) => { nomes.push([uid, name]) } })
  const inv = (await adm('POST', '/members/invite', { email: 'comnome@teste.invalid', role: 'atendente' })).body
  const aceitar = (body: unknown) => s.call(tokenFor('comnome', { name: undefined }), 'POST', `/invites/${inv.code}/accept`, body)
  for (const ruim of ['', ' ', 'A', '12345', 'ana@teste.invalid', '<b>Ana</b>', 'x'.repeat(81), 42]) {
    const r = await aceitar({ displayName: ruim })
    assert.equal(r.status, 400, `nome ${JSON.stringify(ruim)} deveria ser recusado`)
  }
  assert.equal((await db.collection('crm_invites').doc(inv.id).get()).data()!.acceptedAt, undefined, 'nome inválido não gasta o convite')
  assert.deepEqual(nomes, [])
  const ok = await aceitar({ displayName: '  Ana   Teste Convite ' })
  assert.equal(ok.status, 200, JSON.stringify(ok.body))
  assert.equal((await db.collection('users').doc('comnome').get()).data()!.displayName, 'Ana Teste Convite')
  assert.deepEqual(nomes, [['comnome', 'Ana Teste Convite']])
  // conta antiga sem nome: o atendente recebe só o e-mail mascarado
  await db.collection('users').doc('semnome').set({ email: 'sem.nome@teste.invalid', companyRoles: { 'e-a': 'gestor' }, companyIds: ['e-a'] })
  const lista = (await at1('GET', '/members')).body.items as Array<Record<string, unknown>>
  assert.deepEqual(lista.find((m) => m.uid === 'semnome'), { uid: 'semnome', displayName: null, role: 'gestor', emailHint: 's•••@teste.invalid' })
  assert.deepEqual(lista.find((m) => m.uid === 'comnome'), { uid: 'comnome', displayName: 'Ana Teste Convite', role: 'atendente' })
  assert.equal(JSON.stringify(lista).includes('sem.nome@'), false)
  // admin/gestor continuam vendo o e-mail
  assert.equal(((await ges('GET', '/members')).body.items as Array<Record<string, unknown>>).find((m) => m.uid === 'semnome')!.email, 'sem.nome@teste.invalid')
  await db.collection('users').doc('semnome').delete()
})

test('auditoria (admin): paginada, mais recente primeiro; gestor 403; outra empresa não aparece', async () => {
  assert.equal((await ges('GET', '/audit')).status, 403)
  const p1 = await adm('GET', '/audit?limit=3')
  assert.equal(p1.status, 200)
  assert.equal(p1.body.items.length, 3)
  assert.ok(p1.body.next)
  const p2 = await adm('GET', `/audit?limit=3&after=${encodeURIComponent(p1.body.next)}`)
  assert.ok(p2.body.items.length > 0)
  const all = [...p1.body.items, ...p2.body.items]
  assert.equal(new Set(all.map((e: { id: string }) => e.id)).size, all.length)
  for (let i = 1; i < all.length; i++) assert.ok(all[i - 1].at >= all[i].at)
  assert.ok(all.every((e: { companyId: string }) => e.companyId === 'e-a'))
  assert.equal((await adm('GET', '/audit?after=semcursor')).status, 400)
})

test('plataforma (universal): só admin da plataforma cria empresa (+ configurações, funil do modelo e convite do 1º admin)', async () => {
  const plat = uni.as('plat')
  const input = { name: 'Loja de Material Teste', firstAdminEmail: 'dona@loja.invalid', pipelineTemplate: 'pedidos', branding: { primaryColor: '#0F766E' } }
  assert.equal((await adm('POST', '/platform/companies', input)).status, 403)
  assert.equal((await plat('POST', '/platform/companies', { ...input, pipelineTemplate: 'outro' })).status, 400)
  assert.equal((await plat('POST', '/platform/companies', { ...input, firstAdminEmail: 'x' })).status, 400)
  assert.equal((await plat('POST', '/platform/companies', { ...input, branding: { logoUrl: 'http://x.invalid/a.png' } })).status, 400)
  const r = await plat('POST', '/platform/companies', input)
  assert.equal(r.status, 201)
  const { companyId, invite } = r.body
  assert.match(companyId, /^loja-de-material-teste-[0-9a-f]{8}$/)
  assert.equal(invite.role, 'admin')
  assert.equal(invite.email, 'dona@loja.invalid')
  assert.equal((await plat('GET', '/session')).body.companies.length, 0) // admin da plataforma não vira membro
  const dona = (m: string, p: string, b?: unknown) => uni.call(tokenFor('dona', { email: 'dona@loja.invalid' }), m, p, b)
  assert.equal((await dona('POST', `/invites/${invite.code}/accept`)).status, 200)
  const s = (await dona('GET', '/session')).body
  assert.deepEqual(s.companies, [{ id: companyId, name: 'Loja de Material Teste', role: 'admin', branding: { displayName: 'Loja de Material Teste', primaryColor: '#0F766E' } }])
  const pipes = (await dona('GET', '/pipelines')).body.items
  assert.deepEqual(pipes[0].stages.map((x: { name: string }) => x.name), ['Pedido recebido', 'Em separação', 'Conferência', 'Saiu para entrega', 'Entregue', 'Cancelado'])
  assert.equal((await dona('GET', '/contacts')).body.items.length, 0) // nenhum dado de exemplo
  assert.ok((await auditText(companyId)).includes('crm_companies'))
  // a empresa nova não enxerga a A, e a A não enxerga a nova
  assert.equal((await dona('GET', '/members')).body.items.length, 1)
  assert.equal((await adm('GET', '/members')).body.items.every((m: { uid: string }) => m.uid !== 'dona'), true)
  // motivos de perda padrão do modelo "pedidos"; o admin da empresa edita, remove e acrescenta
  assert.deepEqual((await dona('GET', '/settings')).body.lostReasons, ['Achou o preço alto', 'Frete ou prazo de entrega não atendeu', 'Comprou em outro lugar', 'Parou de responder', 'Produto, tamanho ou cor indisponível', 'Desistiu da compra'])
  const editado = await dona('PATCH', '/settings', { lostReasons: ['Achou o preço alto', 'Comprou em outro lugar', 'Loja fechada no dia da retirada'] })
  assert.equal(editado.status, 200, JSON.stringify(editado.body))
  assert.deepEqual((await dona('GET', '/settings')).body.lostReasons, ['Achou o preço alto', 'Comprou em outro lugar', 'Loja fechada no dia da retirada'])
  assert.equal((await dona('PATCH', '/settings', { lostReasons: [] })).status, 200)
  assert.deepEqual((await dona('GET', '/settings')).body.lostReasons, [])
})

test('empresa nova (universal): motivos de perda padrão conforme o modelo de funil; "vazio" começa sem nenhum', async () => {
  const esperado: Record<string, string[]> = {
    vendas: ['Achou o preço alto', 'Fechou com outro fornecedor', 'Sem orçamento no momento', 'Parou de responder', 'O prazo não atendeu', 'Decidiu deixar para depois'],
    servicos: ['Achou o preço alto', 'Fechou com outro profissional ou empresa', 'Sem orçamento no momento', 'Parou de responder', 'O prazo não atendeu', 'Decidiu deixar para depois'],
    pedidos: ['Achou o preço alto', 'Frete ou prazo de entrega não atendeu', 'Comprou em outro lugar', 'Parou de responder', 'Produto, tamanho ou cor indisponível', 'Desistiu da compra'],
    vazio: [],
  }
  const plat = uni.as('plat')
  for (const [modelo, motivos] of Object.entries(esperado)) {
    const r = await plat('POST', '/platform/companies', { name: `Empresa ${modelo} Teste`, firstAdminEmail: `admin.${modelo}@teste.invalid`, pipelineTemplate: modelo })
    assert.equal(r.status, 201, JSON.stringify(r.body))
    const settings = (await db.collection('crm_settings').doc(r.body.companyId).get()).data()!
    assert.deepEqual(settings.lostReasons, motivos, modelo)
    // cabem na validação das configurações (o admin consegue salvar a mesma lista de volta)
    assert.deepEqual(parseSettingsPatch({ lostReasons: motivos }).lostReasons, motivos)
    // a auditoria da criação registra as configurações com os motivos
    if (motivos.length) assert.ok((await auditText(r.body.companyId)).includes(motivos[0]), modelo)
  }
})

test('limite de tentativas no aceite de convite → 429', async () => {
  const limited = await startTestServer({ edition: 'universal', rateLimit: { invitesAcceptPer15Min: 2, writesPerMinute: 1000 } })
  const t = (await Promise.all([1, 2, 3].map(() => limited.call(tokenFor('robo'), 'POST', '/invites/codigoQueNaoExiste12345678/accept')))).map((r) => r.status).sort()
  assert.deepEqual(t, [404, 404, 429])
  const last = await limited.call(tokenFor('robo'), 'POST', '/invites/codigoQueNaoExiste12345678/accept')
  assert.equal(last.status, 429)
  assert.ok(Number(last.headers.get('retry-after')) > 0)
  const w = await startTestServer({ edition: 'universal', rateLimit: { writesPerMinute: 2 } })
  const writes = []
  for (let i = 0; i < 3; i++) writes.push((await w.as('adm')('POST', '/contacts', { name: `Limite ${i}`, channel: 'site', consent: { given: true, text: 't' } })).status)
  assert.deepEqual(writes, [201, 201, 429])
  assert.equal((await w.as('adm')('GET', '/contacts')).status, 200) // leitura não conta
})
