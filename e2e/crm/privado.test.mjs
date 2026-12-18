// CRM Privado (GL12 Studios, GL12 Consulting, SurgiLar) — ponta a ponta, sem mock.
// Rodar pela raiz: npm run e2e:crm  (ou node e2e/crm/run.mjs --edicao=privado)
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { after, before } from 'node:test'
import { defineCommonFlows } from './flows.mjs'
import { closeBrowser, crmPath, login, newPage, PASSWORD, STACK, step, url } from './lib.mjs'
import { createEmulatorUser, ROOT } from './stack.mjs'

assert.equal(STACK.edition, 'privado')

const COMPANIES = [
  { id: 'gl12-studios', name: 'GL12 Studios', logo: 'gl12-studios-icone' },
  { id: 'gl12-consulting', name: 'GL12 Consulting', logo: 'gl12-consulting-icone' },
  { id: 'surgilar', name: 'SurgiLar', logo: 'surgilar-icone' },
]

/** Funil aprovado pelo dono, lido do próprio documento (docs/crm-funis/<empresa>.md, seção "JSON para o seed"). */
function approvedFunnel(companyId) {
  const md = readFileSync(path.join(ROOT, 'docs/crm-funis', `${companyId}.md`), 'utf8')
  const blocks = [...md.matchAll(/```json\n([\s\S]*?)```/g)]
  return JSON.parse(blocks.at(-1)[1])
}

const ctx = {
  admin: { email: 'admin.e2e.privado@teste.invalid' },
  companyName: 'GL12 Studios',
  companyId: 'gl12-studios',
  otherCompany: { userEmail: 'surgilar.e2e.privado@teste.invalid', companyName: 'SurgiLar' },
}

/** Depois do login: escolhe a empresa A no seletor (se ele aparecer) e espera o CRM. */
ctx.enterCompany = async (page, name = ctx.companyName) => {
  const picker = page.getByRole('heading', { name: 'Escolha a empresa' })
  const navEl = page.getByRole('navigation', { name: 'Navegação principal' })
  await picker.or(navEl).first().waitFor()
  if (await picker.isVisible()) await page.getByRole('list', { name: 'Empresas' }).getByRole('button', { name: new RegExp(`^${name}`) }).click()
  await navEl.waitFor()
}

before(() => {
  createEmulatorUser('privado', { email: ctx.admin.email, password: PASSWORD, name: 'Admin Teste E2E', roles: { 'gl12-studios': 'admin', 'gl12-consulting': 'admin', surgilar: 'admin' } })
  createEmulatorUser('privado', { email: ctx.otherCompany.userEmail, password: PASSWORD, name: 'Gestor SurgiLar Teste E2E', roles: { surgilar: 'gestor' } })
  createEmulatorUser('privado', { email: 'sem.empresa.e2e.privado@teste.invalid', password: PASSWORD, name: 'Sem Empresa Teste E2E' })
})
after(closeBrowser)

step('login: senha errada é recusada; entrada certa mostra o seletor com as 3 empresas e as logos oficiais', async () => {
  const page = await newPage()
  await login(page, ctx.admin.email, 'senha-errada-e2e-123')
  await page.getByText('E-mail ou senha incorretos.').waitFor()
  await page.getByLabel('Senha', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await page.getByRole('heading', { name: 'Escolha a empresa' }).waitFor()
  const list = page.getByRole('list', { name: 'Empresas' })
  for (const c of COMPANIES) {
    const btn = list.getByRole('button', { name: new RegExp(`^${c.name}`) })
    await btn.waitFor()
    const img = btn.locator('img')
    await img.waitFor()
    const { src, ok } = await img.evaluate(async (el) => {
      if (!el.complete) await new Promise((r) => el.addEventListener('load', r, { once: true }))
      return { src: el.currentSrc || el.src, ok: el.naturalWidth > 0 }
    })
    assert.ok(ok, `logo de ${c.name} não carregou`)
    assert.match(src, new RegExp(`/marca/${c.logo}-\\d+\\.webp$`), `logo de ${c.name}: ${src}`)
  }
  await list.getByRole('button', { name: /^GL12 Studios/ }).click()
  await page.getByRole('navigation', { name: 'Navegação principal' }).waitFor()
  ctx.page = page
})

step('funis aprovados (docs/crm-funis) nas 3 empresas, sem selo de "sugestão"', async () => {
  const page = ctx.page
  for (const c of COMPANIES) {
    const funnel = approvedFunnel(c.id)
    await page.goto(url(crmPath('empresas')))
    await page.getByRole('list', { name: 'Empresas' }).getByRole('button', { name: new RegExp(`^${c.name}`) }).click()
    await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Funil', exact: true }).click()
    await page.locator(`section[aria-label^="${funnel.stages[0].name}: "]`).waitFor()
    const labels = await page.locator('section[aria-label$=" negócios"]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label').replace(/: \d+ negócios$/, '')))
    assert.deepEqual(labels, funnel.stages.map((s) => s.name), `funil de ${c.name}`)
    assert.equal(await page.getByText('Sugestão — edite as etapas').count(), 0, `${c.name} ainda marcado como sugestão`)
    if (c.id === ctx.companyId) ctx.stages = funnel.stages
    if (c.id === ctx.companyId) ctx.lostReasons = funnel.lostReasons
    if (c.id === ctx.companyId) ctx.lostReason = funnel.lostReasons[0]
  }
  await page.goto(url(crmPath('empresas')))
  await page.getByRole('list', { name: 'Empresas' }).getByRole('button', { name: /^GL12 Studios/ }).click()
  await page.getByRole('navigation', { name: 'Navegação principal' }).waitFor()
})

step('quem não faz parte de nenhuma empresa vê a explicação, e nada do CRM', async () => {
  const page = await newPage()
  await login(page, 'sem.empresa.e2e.privado@teste.invalid')
  await page.getByText('Você ainda não faz parte de nenhuma empresa').waitFor()
  assert.equal(await page.getByRole('navigation', { name: 'Navegação principal' }).count(), 0)
  await page.close()
})

defineCommonFlows(ctx)
