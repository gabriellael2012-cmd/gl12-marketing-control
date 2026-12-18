// CRM Universal (para qualquer cliente) — ponta a ponta, sem mock.
// O administrador da plataforma cria a empresa → convite → o primeiro admin cria a conta, confirma o e-mail,
// aceita e já entra com a marca da empresa (nome e cor). Depois, os mesmos fluxos da edição privada.
// Rodar pela raiz: npm run e2e:crm  (ou node e2e/crm/run.mjs --edicao=universal)
import assert from 'node:assert/strict'
import { after, before } from 'node:test'
import { defineCommonFlows } from './flows.mjs'
import { api, closeBrowser, confirmPasswordIfAsked, crmPath, login, newPage, openVerifyLink, PASSWORD, signInRest, STACK, step, url } from './lib.mjs'
import { createEmulatorUser, PLATFORM_ADMIN_UID } from './stack.mjs'

assert.equal(STACK.edition, 'universal')

const PLATFORM = { email: 'plataforma.e2e@teste.invalid' }
const COMPANY = { name: 'Empresa Teste E2E Universal', color: '#0F766E' }
const OTHER = { name: 'Outra Empresa Teste E2E', color: '#9333EA', adminEmail: 'outra.admin.e2e@teste.invalid' }

const ctx = {
  admin: { email: 'primeiro.admin.e2e@teste.invalid' },
  companyName: COMPANY.name,
  otherCompany: { userEmail: OTHER.adminEmail, companyName: OTHER.name },
}

ctx.enterCompany = async (page, name = ctx.companyName) => {
  const picker = page.getByRole('heading', { name: 'Escolha a empresa' })
  const navEl = page.getByRole('navigation', { name: 'Navegação principal' })
  await picker.or(navEl).first().waitFor()
  if (await picker.isVisible()) await page.getByRole('list', { name: 'Empresas' }).getByRole('button', { name: new RegExp(`^${name}`) }).click()
  await navEl.waitFor()
}

/** Na tela da plataforma: cria a empresa e devolve { link, code }. */
async function createCompany(page, { name, color, adminEmail }) {
  await page.goto(url(crmPath('plataforma')))
  await page.getByLabel('Nome da empresa').fill(name)
  await page.getByRole('textbox', { name: 'Cor da marca' }).fill(color)
  await page.getByLabel('E-mail do primeiro administrador').fill(adminEmail)
  await page.getByRole('button', { name: 'Criar empresa e gerar convite' }).click()
  await confirmPasswordIfAsked(page)
  await page.getByRole('heading', { name: `Empresa “${name}” criada` }).waitFor()
  const link = await page.getByLabel('Link de convite do primeiro administrador').inputValue()
  const code = await page.getByLabel('Código do convite').inputValue()
  return { link, code }
}

before(() => {
  createEmulatorUser('universal', { email: PLATFORM.email, password: PASSWORD, uid: PLATFORM_ADMIN_UID, name: 'Plataforma Teste E2E' })
  createEmulatorUser('universal', { email: OTHER.adminEmail, password: PASSWORD, name: 'Admin Outra Teste E2E' })
})
after(closeBrowser)

step('plataforma: admin da plataforma cria a empresa (nome e cor) e recebe o link de convite; a lista mostra a empresa', async () => {
  const page = await newPage()
  await login(page, PLATFORM.email)
  await page.getByText('Você ainda não faz parte de nenhuma empresa').waitFor()
  await page.getByRole('button', { name: 'Criar empresa' }).click()
  await page.getByRole('heading', { name: 'Administração da plataforma' }).waitFor()
  const created = await createCompany(page, { name: COMPANY.name, color: COMPANY.color, adminEmail: ctx.admin.email })
  assert.match(created.link, /\/convite\//)
  ctx.inviteLink = created.link
  const list = page.getByRole('list', { name: 'Empresas da plataforma' })
  await list.locator('li', { hasText: COMPANY.name }).getByText('Ninguém entrou ainda').waitFor()
  ctx.platformPage = page
})

step('primeiro admin: cria a conta pelo link, confirma o e-mail, vê a marca no convite, aceita e entra com o nome e a cor da empresa', async () => {
  const page = await newPage()
  await page.goto(ctx.inviteLink)
  await page.getByRole('heading', { name: 'Criar conta' }).waitFor()
  await page.getByLabel(/Seu nome/).fill('Admin Teste E2E')
  await page.getByLabel('E-mail').fill(ctx.admin.email)
  await page.getByLabel('Senha', { exact: true }).fill(PASSWORD)
  await page.getByLabel('Repita a senha').fill(PASSWORD)
  await page.getByRole('button', { name: 'Criar conta' }).click()
  await page.getByRole('heading', { name: 'Confirme o seu e-mail' }).waitFor()
  await openVerifyLink(ctx.admin.email)
  await page.getByRole('button', { name: 'Já confirmei' }).click()

  await page.getByRole('heading', { name: `${COMPANY.name} convidou você` }).waitFor()
  const bar = await page.getByTestId('invite-brand-bar').evaluate((el) => getComputedStyle(el).backgroundColor)
  assert.equal(bar, 'rgb(15, 118, 110)') // #0F766E
  await page.locator('dd', { hasText: 'Administrador' }).waitFor()
  await page.getByRole('button', { name: 'Aceitar convite' }).click()
  await page.getByRole('heading', { name: 'Convite aceito' }).waitFor()
  await page.getByRole('button', { name: 'Abrir o CRM' }).click()
  await page.getByRole('navigation', { name: 'Navegação principal' }).waitFor()
  await page.getByText(COMPANY.name).first().waitFor()
  const accent = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--crm-accent').trim().toLowerCase())
  assert.equal(accent, COMPANY.color.toLowerCase())
  ctx.page = page

  // dados para os fluxos comuns (lidos da API real com o token do admin)
  const token = await signInRest(ctx.admin.email)
  const s = await api(token, 'GET', '/session')
  const mine = s.body.companies.find((c) => c.name === COMPANY.name)
  assert.equal(mine.role, 'admin')
  ctx.companyId = mine.id
  const pipes = await api(token, 'GET', '/pipelines', { company: mine.id })
  ctx.stages = pipes.body.items.find((p) => p.isDefault).stages
  const settings = await api(token, 'GET', '/settings', { company: mine.id })
  // empresa nova começa com os motivos de perda padrão do modelo escolhido (o formulário vem com "Vendas")
  assert.deepEqual(settings.body.lostReasons, ['Achou o preço alto', 'Fechou com outro fornecedor', 'Sem orçamento no momento', 'Parou de responder', 'O prazo não atendeu', 'Decidiu deixar para depois'])
  ctx.lostReasons = settings.body.lostReasons
  ctx.lostReason = settings.body.lostReasons[0]

  // a plataforma passa a contar 1 pessoa
  await ctx.platformPage.reload()
  await ctx.platformPage.getByRole('list', { name: 'Empresas da plataforma' }).locator('li', { hasText: COMPANY.name }).getByText('1 pessoa').waitFor()
})

step('segunda empresa (para o teste de isolamento): criada pela plataforma e aceita pelo admin dela', async () => {
  const { code } = await createCompany(ctx.platformPage, { name: OTHER.name, color: OTHER.color, adminEmail: OTHER.adminEmail })
  const token = await signInRest(OTHER.adminEmail)
  const r = await api(token, 'POST', `/invites/${encodeURIComponent(code)}/accept`, { body: {} })
  assert.equal(r.status, 200, JSON.stringify(r.body))
  await ctx.platformPage.close()
})

defineCommonFlows(ctx)
