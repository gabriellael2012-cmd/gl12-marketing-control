// Ferramentas dos testes ponta a ponta: navegador (Playwright, já instalado na máquina), API REST do emulador do
// Auth (os e-mails NÃO são enviados: o emulador guarda os links, e o teste os lê) e chamadas diretas à API do CRM.
// Tudo só em 127.0.0.1. Nomes e e-mails de teste sempre marcados ("Teste E2E", @teste.invalid).
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { test } from 'node:test'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

export const STACK = JSON.parse(process.env.E2E_STACK ?? 'null')
if (!STACK) throw new Error('Rode pelos scripts: npm run e2e:crm (ou node e2e/crm/run.mjs --edicao=...)')
const OUT = process.env.E2E_OUT_DIR ?? path.resolve('.e2e-saida')
mkdirSync(OUT, { recursive: true })

/** Senha forte de teste (passa na política: 12+ caracteres, fora da lista comum). Só existe no emulador. */
export const PASSWORD = 'Teste-E2E-cavalo-grampo-27'

const pages = new Set()
let browser

export async function getBrowser() {
  browser ??= await chromium.launch()
  return browser
}

export async function closeBrowser() {
  if (browser) await browser.close()
  browser = undefined
}

/** Página nova num contexto isolado (outra "pessoa"/aparelho). */
export async function newPage() {
  const b = await getBrowser()
  const ctx = await b.newContext({ locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', viewport: { width: 1360, height: 900 }, acceptDownloads: true })
  const page = await ctx.newPage()
  page.setDefaultTimeout(15_000)
  page.on('pageerror', (e) => console.log(`[navegador] erro na página: ${e.message}`))
  page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && m.text().startsWith('CRM:')) console.log(`[navegador] ${m.text()}`) })
  pages.add(page)
  page.on('close', () => pages.delete(page))
  return page
}

let shotN = 0
async function screenshotAll(name) {
  for (const p of pages) {
    if (p.isClosed()) continue
    const file = path.join(OUT, `${STACK.edition}-falha-${String(++shotN).padStart(2, '0')}-${name.replace(/[^\w-]+/g, '_').slice(0, 60)}.png`)
    await p.screenshot({ path: file, fullPage: true }).catch(() => {})
    console.log(`[e2e] captura de tela: ${file}`)
  }
}

/** test() que tira captura de tela de todas as páginas abertas quando falha. */
export function step(name, fn) {
  return test(name, async (t) => {
    try {
      await fn(t)
    } catch (e) {
      await screenshotAll(name)
      throw e
    }
  })
}

export const url = (p) => `${STACK.webUrl}${p}`
export const crmPath = (p = '') => `${STACK.basePath}${p ? `/${p.replace(/^\//, '')}` : ''}` || '/'

/** Entra pela tela de login real. */
export async function login(page, email, password = PASSWORD) {
  await page.goto(url(STACK.loginPath))
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
}

/** Se o servidor pediu login recente ("Confirme a sua senha"), confirma. Devolve true se o diálogo apareceu. */
export async function confirmPasswordIfAsked(page, password = PASSWORD, waitMs = 2500) {
  const dialog = page.getByRole('dialog', { name: 'Confirme a sua senha' })
  try {
    await dialog.waitFor({ state: 'visible', timeout: waitMs })
  } catch {
    return false
  }
  await dialog.getByLabel('Sua senha').fill(password)
  await dialog.getByRole('button', { name: 'Confirmar' }).click()
  await dialog.waitFor({ state: 'hidden' })
  return true
}

/** Navegação principal (links da barra lateral). */
export async function nav(page, name) {
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name, exact: true }).click()
}

/* ------------------------- emulador do Auth (REST) ------------------------- */

const KEY = 'demo-api-key'

async function authPost(pathname, body, owner = false) {
  const r = await fetch(`${STACK.authUrl}/identitytoolkit.googleapis.com/v1/${pathname}?key=${KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(owner ? { Authorization: 'Bearer owner' } : {}) },
    body: JSON.stringify(body),
  })
  const j = await r.json()
  if (!r.ok) throw new Error(`Auth emulador ${pathname}: ${JSON.stringify(j)}`)
  return j
}

// Sem servidor: guarda quem é o dono de cada token, para `api()` entrar como a mesma pessoa no servidor de bolso.
const credOf = new Map()
export async function signInRest(email, password = PASSWORD) {
  const token = (await authPost('accounts:signInWithPassword', { email, password, returnSecureToken: true })).idToken
  credOf.set(token, { email, password })
  return token
}

/** Nome (displayName) da conta no Auth do emulador. */
export async function authDisplayName(email, password = PASSWORD) {
  const idToken = await signInRest(email, password)
  return (await authPost('accounts:lookup', { idToken })).users?.[0]?.displayName ?? null
}

/** Links que o emulador "enviaria" por e-mail (confirmação, nova senha). */
export async function oobCodes() {
  const r = await fetch(`${STACK.authUrl}/emulator/v1/projects/${STACK.project}/oobCodes`)
  return (await r.json()).oobCodes ?? []
}

export async function lastOob(email, requestType) {
  const list = (await oobCodes()).filter((c) => c.email === email.toLowerCase() && c.requestType === requestType)
  return list.at(-1) ?? null
}

/** Abre o link de confirmação de e-mail (como a pessoa clicando no e-mail). */
export async function openVerifyLink(email) {
  const c = await lastOob(email, 'VERIFY_EMAIL')
  if (!c) throw new Error(`nenhum link de confirmação para ${email}`)
  const r = await fetch(c.oobLink)
  if (!r.ok) throw new Error(`link de confirmação respondeu ${r.status}`)
}

/** Conclui o "esqueci minha senha" com o código do link (o que a página do Firebase faria). */
export async function completePasswordReset(email, newPassword) {
  const c = await lastOob(email, 'PASSWORD_RESET')
  if (!c) throw new Error(`nenhum link de nova senha para ${email}`)
  await authPost('accounts:resetPassword', { oobCode: c.oobCode, newPassword })
}

/* ------------------------- API do CRM (preparação e conferência) ------------------------- */

export async function api(token, method, pathname, { body, company } = {}) {
  if (STACK.semServidor) {
    const cred = credOf.get(token)
    if (!cred) throw new Error('api() sem servidor: use um token de signInRest()')
    const { localApiCall } = await import('./sem-servidor.ts')
    return localApiCall(STACK, cred, method, pathname, { body, company })
  }
  const r = await fetch(`${STACK.apiUrl}${pathname}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(company ? { 'X-Company-Id': company } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await r.text()
  return { status: r.status, body: text ? JSON.parse(text) : null }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
