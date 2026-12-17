// Importação de contatos por CSV (prévia + confirmação), pela API HTTP no emulador.
import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { detectDelimiter, parseCsv } from './importer.js'
import { auditText, db, installIndexGuard, seedUser, startTestServer, wipeEmulator } from './test/helpers.js'

installIndexGuard()
type Call = (method: string, path: string, body?: unknown) => Promise<{ status: number; body: any }> // eslint-disable-line @typescript-eslint/no-explicit-any
let adm: Call, ges: Call, at1: Call, admB: Call
const defaults = { channel: 'indicacao', consentText: 'Lista de clientes que pediram contato (teste)', consentGiven: true }
const mapping = { name: 'Nome', phone: 'Telefone', email: 'E-mail', tags: 'Etiquetas' }

before(async () => {
  await wipeEmulator()
  await seedUser('adm', { 'i-a': 'admin' }); await seedUser('ges', { 'i-a': 'gestor' }); await seedUser('at1', { 'i-a': 'atendente' })
  await seedUser('admB', { 'i-b': 'admin' })
  const s = await startTestServer({ edition: 'universal' })
  adm = s.as('adm'); ges = s.as('ges'); at1 = s.as('at1'); admB = s.as('admB')
})

test('CSV: detecta ; ou , (fora de aspas), BOM, aspas com separador e quebra de linha dentro', () => {
  assert.equal(detectDelimiter('Nome;Telefone;Cidade\n'), ';')
  assert.equal(detectDelimiter('"Silva; Maria",Telefone\n'), ',')
  const { columns, rows } = parseCsv('\uFEFFNome;Telefone;Obs\r\n"Silva; Maria";11999990001;"linha 1\nlinha 2"\r\n\r\nJosé;;\r\n')
  assert.deepEqual(columns, ['Nome', 'Telefone', 'Obs'])
  assert.deepEqual(rows, [['Silva; Maria', '11999990001', 'linha 1\nlinha 2'], ['José', '', '']])
  assert.throws(() => parseCsv(''), /vazio/)
  assert.throws(() => parseCsv('Nome,Nome\nx,y'), /mesmo nome/)
})

test('prévia: erros por linha, duplicados contra o banco e dentro do arquivo; nada é gravado', async () => {
  const existente = (await adm('POST', '/contacts', { name: 'Já Cadastrada', channel: 'site', consent: { given: true, text: 'x' }, phone: '11911112222' })).body
  const csv = [
    '\uFEFFNome;Telefone;E-mail;Etiquetas',
    '"Souza; Ana";(11) 98888-0001;ana@teste.invalid;"vip, quente"',
    ';11988880002;;',                                  // sem nome
    'Bruno Teste;11988880003;email-ruim;',             // e-mail inválido
    'Cópia da Já Cadastrada;11911112222;;',            // duplicado no banco (telefone)
    'Carla Teste;11988880004;carla@teste.invalid;',
    'Carla Repetida;;CARLA@teste.invalid;',            // duplicado dentro do arquivo (e-mail)
  ].join('\r\n')
  const antes = (await db.collection('crm_contacts').where('companyId', '==', 'i-a').get()).size
  const r = await adm('POST', '/contacts/import/preview', { csv, mapping, defaults })
  assert.equal(r.status, 200)
  assert.deepEqual(r.body.columns, ['Nome', 'Telefone', 'E-mail', 'Etiquetas'])
  const rows = r.body.rows
  assert.equal(rows.length, 6)
  assert.equal(rows[0].row, 2)
  assert.equal(rows[0].ok, true)
  assert.equal(rows[0].data.name, 'Souza; Ana')
  assert.equal(rows[0].data.phone, '5511988880001')
  assert.deepEqual(rows[0].data.tags, ['vip', 'quente'])
  assert.equal(rows[0].data.channel, 'indicacao')
  assert.equal(rows[1].ok, false); assert.match(rows[1].errors[0], /Nome/)
  assert.equal(rows[2].ok, false); assert.match(rows[2].errors[0], /E-mail/)
  assert.deepEqual(rows[3].duplicateOf, { contactId: existente.id })
  assert.deepEqual(rows[5].duplicateOf, { row: 6 })
  assert.equal(r.body.validCount, 2)
  assert.equal(r.body.invalidCount, 2)
  assert.equal(r.body.duplicateCount, 2)
  assert.equal((await db.collection('crm_contacts').where('companyId', '==', 'i-a').get()).size, antes)
})

test('prévia: validação de mapeamento, padrões, tamanho e limite de linhas; permissão', async () => {
  const csv = 'Nome,Telefone\nMaria Teste,11999990000'
  assert.equal((await at1('POST', '/contacts/import/preview', { csv, mapping, defaults })).status, 403)
  assert.equal((await adm('POST', '/contacts/import/preview', { csv, mapping: { name: 'Coluna que não existe' }, defaults })).status, 400)
  assert.equal((await adm('POST', '/contacts/import/preview', { csv, mapping: { phone: 'Telefone' }, defaults })).status, 400) // sem nome
  assert.equal((await adm('POST', '/contacts/import/preview', { csv, mapping: { name: 'Nome', cpf: 'Telefone' }, defaults })).status, 400)
  assert.equal((await adm('POST', '/contacts/import/preview', { csv, mapping: { name: 'Nome' }, defaults: { ...defaults, channel: 'tv' } })).status, 400)
  assert.equal((await adm('POST', '/contacts/import/preview', { csv, mapping: { name: 'Nome' }, defaults: { ...defaults, consentText: '' } })).status, 400)
  assert.equal((await adm('POST', '/contacts/import/preview', { csv, mapping: { name: 'Nome' }, defaults: { ...defaults, contentSourceId: 'nao-existe' } })).status, 400)
  const big = 'Nome\n' + 'x'.repeat(2 * 1024 * 1024)
  assert.equal((await adm('POST', '/contacts/import/preview', { csv: big, mapping: { name: 'Nome' }, defaults })).status, 413)
  const many = 'Nome\n' + Array.from({ length: 2001 }, (_, i) => `Pessoa ${i}`).join('\n')
  assert.equal((await adm('POST', '/contacts/import/preview', { csv: many, mapping: { name: 'Nome' }, defaults })).status, 400)
  const ok = await ges('POST', '/contacts/import/preview', { csv, mapping: { name: 'Nome', phone: 'Telefone' }, defaults })
  assert.equal(ok.status, 200)
})

test('confirmar: revalida, pula ou lista duplicados, grava com auditoria (sem dados pessoais); isolamento', async () => {
  const rows = [
    { name: 'Diego Importado', phone: '11977770001', channel: 'indicacao', consent: { given: true, text: 'Planilha (teste)' }, tags: ['Importado'] },
    { name: 'Já Cadastrada de Novo', phone: '11911112222', channel: 'indicacao', consent: { given: true, text: 'Planilha (teste)' } },
    { name: '', channel: 'indicacao', consent: { given: true, text: 'Planilha (teste)' } },
    { name: 'Elisa Importada', email: 'elisa@teste.invalid', channel: 'site', consent: { given: true, text: 'Planilha (teste)' } },
    { name: 'Elisa Repetida', email: 'elisa@teste.invalid', channel: 'site', consent: { given: true, text: 'Planilha (teste)' } },
  ]
  assert.equal((await at1('POST', '/contacts/import/commit', { rows, skipDuplicates: true })).status, 403)
  assert.equal((await adm('POST', '/contacts/import/commit', { rows, skipDuplicates: 'sim' })).status, 400)
  assert.equal((await adm('POST', '/contacts/import/commit', { rows: Array.from({ length: 2001 }, () => rows[0]), skipDuplicates: true })).status, 400)
  const r = await adm('POST', '/contacts/import/commit', { rows, skipDuplicates: true })
  assert.equal(r.status, 200)
  assert.deepEqual(r.body, { created: 2, skipped: 2, errors: [{ index: 2, error: r.body.errors[0].error }] })
  const diego = (await adm('GET', '/contacts?q=diego')).body.items[0]
  assert.equal(diego.phone, '5511977770001')
  assert.deepEqual(diego.tags, ['importado'])
  assert.equal(diego.consent.recordedBy, 'adm')
  // sem pular: duplicados viram erro
  const r2 = await adm('POST', '/contacts/import/commit', { rows: [rows[0]], skipDuplicates: false })
  assert.equal(r2.body.created, 0)
  assert.match(r2.body.errors[0].error, /duplicado/)
  // empresa B importa o mesmo telefone sem problema (duplicado é por empresa)
  assert.equal((await admB('POST', '/contacts/import/commit', { rows: [rows[0]], skipDuplicates: true })).body.created, 1)
  const audit = await auditText('i-a')
  assert.ok(audit.includes('crm_imports'))
  for (const pii of ['Diego Importado', '5511977770001', 'elisa@teste.invalid']) assert.equal(audit.includes(pii), false, `auditoria vazou: ${pii}`)
})
