// Fluxos comuns às duas edições (o arquivo de cada edição prepara o `ctx` e chama defineCommonFlows).
// ctx: { admin: { email }, page (admin já dentro da empresa A), companyName, companyId, stages: [{ name, kind }],
//        lostReason, otherCompany: { userEmail, companyName } }
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import {
  api,
  completePasswordReset,
  authDisplayName,
  confirmPasswordIfAsked,
  crmPath,
  lastOob,
  login,
  nav,
  newPage,
  openVerifyLink,
  PASSWORD,
  signInRest,
  sleep,
  STACK,
  step,
  url,
} from './lib.mjs'
import { RECENT_LOGIN_E2E_SEC } from './stack.mjs'

const ED = STACK.edition
const tag = ED === 'privado' ? 'P' : 'U'
const CONTACT_A = `Contato Teste E2E ${tag} Ana`
const CONTACT_B = `Contato Teste E2E ${tag} Bruno`
const PHONE_A = ED === 'privado' ? '(11) 98765-1001' : '(21) 98765-2001'
const PHONE_B = ED === 'privado' ? '(11) 98765-1002' : '(21) 98765-2002'
const DEAL = `Negócio Teste E2E ${tag} 1`
const DEAL2 = `Negócio Teste E2E ${tag} 2`

/** Cria contato pela tela "Novo contato". */
async function createContact(page, { name, phone, channel = 'Instagram', consent = 'Sim, autorizou' }) {
  await page.goto(url(crmPath('contatos/novo')))
  await page.getByRole('textbox', { name: 'Nome', exact: true }).fill(name)
  if (phone) await page.getByLabel('Telefone / WhatsApp').fill(phone)
  await page.getByRole('radiogroup', { name: 'Canal de origem' }).getByText(channel, { exact: true }).click()
  await page.getByRole('radiogroup', { name: 'Autorização de contato comercial' }).getByText(consent, { exact: true }).click()
  await page.getByLabel('Como / onde foi obtido').fill('Teste E2E: cadastro automático do teste')
  await page.getByRole('button', { name: 'Salvar contato' }).click()
}

/** Número de negócios na coluna da etapa (pelo rótulo acessível "Etapa: N negócios"). */
async function stageCount(page, stageName) {
  const label = await page.locator(`section[aria-label^="${stageName}: "]`).first().getAttribute('aria-label')
  return Number(/: (\d+) neg/.exec(label ?? '')?.[1] ?? NaN)
}

async function waitStageCount(page, stageName, n) {
  await page.locator(`section[aria-label="${stageName}: ${n} negócios"]`).waitFor()
}

export function defineCommonFlows(ctx) {
  step('contatos: validação, criar, duplicado (409) abre o existente, busca, filtro, editar e histórico', async () => {
    const page = ctx.page
    await page.goto(url(crmPath('contatos/novo')))
    await page.getByRole('button', { name: 'Salvar contato' }).click()
    await page.getByText('Informe o nome.').waitFor()
    await page.getByText('Escolha por onde o contato chegou.').waitFor()
    await page.getByText('Informe se a pessoa autorizou o contato comercial.').waitFor()

    await createContact(page, { name: CONTACT_A, phone: PHONE_A })
    await page.getByRole('heading', { name: CONTACT_A }).waitFor()
    ctx.contactAUrl = page.url()
    ctx.contactAId = ctx.contactAUrl.split('/').at(-1)

    // mesmo telefone → 409 → link para o existente
    await createContact(page, { name: `${CONTACT_A} Repetida`, phone: PHONE_A })
    await page.getByText('Já existe um contato com este telefone.').waitFor()
    await page.getByRole('link', { name: 'Abrir o contato existente' }).click()
    await page.getByRole('heading', { name: CONTACT_A }).waitFor()
    assert.equal(page.url(), ctx.contactAUrl)

    await createContact(page, { name: CONTACT_B, phone: PHONE_B, channel: 'WhatsApp' })
    await page.getByRole('heading', { name: CONTACT_B }).waitFor()

    // busca
    await nav(page, 'Contatos')
    const list = page.getByRole('table')
    await list.getByText(CONTACT_B).waitFor()
    await page.getByRole('searchbox', { name: 'Buscar contatos' }).fill('ana')
    await list.getByText(CONTACT_A).waitFor()
    await list.getByText(CONTACT_B).waitFor({ state: 'detached' })
    await page.getByRole('searchbox', { name: 'Buscar contatos' }).fill('')
    // filtro por canal
    await page.getByRole('combobox', { name: 'Filtrar por canal' }).selectOption({ label: 'WhatsApp' })
    await list.getByText(CONTACT_B).waitFor()
    await list.getByText(CONTACT_A).waitFor({ state: 'detached' })
    await page.getByRole('combobox', { name: 'Filtrar por canal' }).selectOption({ label: 'Todos os canais' })

    // editar
    await page.goto(ctx.contactAUrl)
    await page.getByRole('button', { name: 'Editar', exact: true }).click()
    await page.getByLabel('Cidade').fill('Cidade Teste E2E')
    await page.getByRole('button', { name: 'Salvar alterações' }).click()
    await page.getByText('Cidade Teste E2E').first().waitFor()

    // histórico
    await page.getByRole('textbox', { name: 'Descrição da atividade' }).fill('Ligação de teste E2E: pediu orçamento')
    await page.getByRole('button', { name: 'Registrar', exact: true }).click()
    await page.getByRole('list', { name: 'Atividades' }).getByText('Ligação de teste E2E: pediu orçamento').waitFor()
    await page.reload()
    await page.getByRole('list', { name: 'Atividades' }).getByText('Ligação de teste E2E: pediu orçamento').waitFor()
  })

  step('negócios: criar, arrastar no funil, mover por teclado e por menu, perdido com motivo; tudo persiste ao recarregar', async () => {
    const page = ctx.page
    const open = ctx.stages.filter((s) => s.kind === 'open').map((s) => s.name)
    const lost = ctx.stages.find((s) => s.kind === 'lost').name
    const won = ctx.stages.find((s) => s.kind === 'won').name

    // criar a partir do contato
    await page.goto(ctx.contactAUrl)
    await page.getByRole('button', { name: 'Negócio', exact: true }).click()
    let dialog = page.getByRole('dialog', { name: 'Novo negócio' })
    await dialog.getByLabel('Título').fill(DEAL)
    await dialog.getByLabel('Valor (R$)').fill('1500')
    await dialog.getByRole('button', { name: /Criar/ }).click()
    await dialog.waitFor({ state: 'hidden' })
    await page.goto(ctx.contactAUrl)
    await page.getByRole('button', { name: 'Negócio', exact: true }).click()
    dialog = page.getByRole('dialog', { name: 'Novo negócio' })
    await dialog.getByLabel('Título').fill(DEAL2)
    await dialog.getByRole('button', { name: /Criar/ }).click()
    await dialog.waitFor({ state: 'hidden' })

    await nav(page, 'Funil')
    await waitStageCount(page, open[0], 2)

    // arrastar com o mouse: etapa 1 → etapa 2
    const card = page.getByRole('button', { name: `Arrastar ${DEAL}` })
    const from = await card.boundingBox()
    const to = await page.locator(`section[aria-label^="${open[1]}: "]`).boundingBox()
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
    await page.mouse.down()
    await page.mouse.move(from.x + 30, from.y + 10, { steps: 5 })
    await page.mouse.move(to.x + to.width / 2, to.y + 60, { steps: 15 })
    await page.mouse.up()
    await waitStageCount(page, open[1], 1)
    await waitStageCount(page, open[0], 1)

    // teclado: Espaço pega, setas escolhem, Espaço solta (etapa 2 → etapa 3)
    await page.getByRole('button', { name: `Arrastar ${DEAL}` }).focus()
    await page.keyboard.press('Space')
    const live = page.locator('[id^="DndLiveRegion"]')
    let ok = false
    for (let i = 0; i < 40 && !ok; i++) {
      await page.keyboard.press('ArrowRight')
      ok = ((await live.textContent()) ?? '').includes(`sobre a etapa ${open[2]}.`)
    }
    assert.ok(ok, 'teclado não chegou na etapa 3')
    await page.keyboard.press('Space')
    await waitStageCount(page, open[2], 1)

    // menu "Mover para…": etapa 3 → ganho
    await page.getByRole('button', { name: `Mover ${DEAL} para outra etapa` }).click()
    await page.getByRole('menuitem', { name: won }).click()
    await waitStageCount(page, won, 1)

    // perdido exige motivo
    await page.getByRole('button', { name: `Mover ${DEAL2} para outra etapa` }).click()
    await page.getByRole('menuitem', { name: lost }).click()
    dialog = page.getByRole('dialog')
    // com motivos cadastrados é uma lista (os padrão da empresa) + "Outro motivo…"; sem nenhum, um texto livre
    if (ctx.lostReasons) {
      const options = await dialog.getByLabel('Motivo').locator('option').allTextContents()
      assert.deepEqual(options, ['Escolha…', ...ctx.lostReasons, 'Outro motivo…'], 'motivos de perda na janela')
    }
    if (ctx.lostReason) await dialog.getByLabel('Motivo').selectOption({ label: ctx.lostReason })
    else await dialog.getByLabel('Motivo').fill('Motivo Teste E2E: achou caro')
    await dialog.locator('button[type="submit"]').click()
    await waitStageCount(page, lost, 1)
    // a tela já mostra a mudança; espera terminar de gravar ("Salvando…" some) antes de recarregar
    await page.getByRole('status').filter({ hasText: 'Salvando…' }).waitFor({ state: 'hidden' })

    await page.reload()
    await waitStageCount(page, won, 1)
    await waitStageCount(page, lost, 1)
    await waitStageCount(page, open[0], 0)
    assert.equal(await stageCount(page, open[1]), 0)
  })

  step('tarefas, "Hoje" e próximas melhores ações: aceitar, adiar e dispensar', async () => {
    const page = ctx.page
    await nav(page, 'Hoje')
    const yesterday = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(Date.now() - 36 * 3600_000))
    for (const n of [1, 2, 3]) {
      await page.getByRole('button', { name: 'Nova tarefa' }).first().click()
      const dialog = page.getByRole('dialog', { name: 'Nova tarefa' })
      await dialog.getByLabel('O que fazer').fill(`Tarefa Teste E2E ${tag} ${n}`)
      await dialog.getByLabel('Data').fill(yesterday)
      await dialog.getByRole('button', { name: 'Criar tarefa' }).click()
      await dialog.waitFor({ state: 'hidden' })
    }
    const sug = page.getByRole('region', { name: /Próximas melhores ações/ }).or(page.locator('section', { hasText: 'Próximas melhores ações' }))
    await page.reload()
    for (const n of [1, 2, 3]) await sug.getByText(`Tarefa "Tarefa Teste E2E ${tag} ${n}" venceu`, { exact: false }).waitFor()

    const item = (n) => sug.locator('li', { hasText: `Tarefa Teste E2E ${tag} ${n}"` })
    await item(1).getByRole('button', { name: 'Aceitar' }).click()
    await page.getByText('Sugestão aceita: tarefa criada.').waitFor()
    await item(2).getByRole('button', { name: 'Adiar' }).click()
    await page.getByRole('menuitem', { name: 'Até amanhã' }).click()
    await page.getByText('Sugestão adiada.').waitFor()
    await item(3).getByRole('button', { name: 'Dispensar' }).click()
    const confirm = page.getByRole('dialog', { name: 'Dispensar sugestão?' })
    await confirm.getByRole('button', { name: 'Dispensar' }).click()
    await page.getByText('Sugestão dispensada.').waitFor()

    await page.reload()
    await page.getByText(`Tarefa Teste E2E ${tag} 3`).first().waitFor()
    for (const n of [1, 2, 3]) assert.equal(await item(n).count(), 0, `sugestão ${n} ainda aparece`)
  })

  step('importar CSV com ";", BOM e duplicados (no arquivo e no banco)', async () => {
    const page = ctx.page
    const csv = '\uFEFFnome;telefone;email\n' +
      `Importado Teste E2E ${tag} 1;(31) 97777-0001;imp1@teste.invalid\n` +
      `Importado Teste E2E ${tag} 2;(31) 97777-0002;imp2@teste.invalid\n` +
      `Importado Teste E2E ${tag} 2 Repetido;(31) 97777-0002;\n` +
      `${CONTACT_A} (já existe);${PHONE_A};\n` +
      `;;\n`
    const file = path.join(process.env.E2E_OUT_DIR, `${ED}-importacao-teste.csv`)
    writeFileSync(file, csv)
    await nav(page, 'Importar CSV')
    await page.locator('input[type="file"]').setInputFiles(file)
    await page.getByRole('combobox', { name: 'Canal de origem' }).selectOption({ index: 1 }).catch(() => {})
    const consent = page.getByLabel(/Como \/ onde o consentimento/)
    if (await consent.count()) await consent.fill('Teste E2E: lista de teste')
    await page.getByRole('button', { name: 'Ver prévia' }).click()
    await page.getByText('Duplicado').first().waitFor()
    assert.equal(await page.getByText('Duplicado', { exact: true }).count(), 2)
    await page.getByRole('button', { name: 'Importar 2 contatos' }).click()
    await page.getByText('Importação concluída').waitFor()
    await nav(page, 'Contatos')
    await page.getByRole('table').getByText(`Importado Teste E2E ${tag} 1`).waitFor()
    await page.getByRole('table').getByText(`Importado Teste E2E ${tag} 2`, { exact: true }).waitFor()
    assert.equal(await page.getByRole('table').getByText(`Importado Teste E2E ${tag} 2 Repetido`).count(), 0)
  })

  step('configurações: etiquetas, origens e etapas do funil', async () => {
    const page = ctx.page
    await page.goto(url(crmPath('configuracoes/etiquetas')))
    await page.getByRole('textbox', { name: 'Nova etiqueta' }).fill(`etiqueta-teste-e2e-${tag}`)
    await page.getByRole('button', { name: 'Adicionar' }).click()
    await page.getByText(`etiqueta-teste-e2e-${tag}`).first().waitFor() // "Adicionar" já grava
    await page.reload()
    await page.getByText(`etiqueta-teste-e2e-${tag}`).first().waitFor()

    await page.goto(url(crmPath('configuracoes/origens')))
    await page.getByRole('button', { name: /Nova origem|Cadastrar a primeira/ }).first().click()
    const d = page.getByRole('dialog')
    await d.getByLabel('Nome').fill(`Vídeo Teste E2E ${tag}`)
    await d.getByRole('button', { name: /Salvar|Criar|Cadastrar/ }).click()
    await d.waitFor({ state: 'hidden' })
    await page.getByText(`Vídeo Teste E2E ${tag}`).waitFor()

    await page.goto(url(crmPath('configuracoes/funil')))
    const first = ctx.stages[0].name
    const input = page.getByRole('textbox', { name: 'Nome da etapa 1' })
    await input.fill(`${first} (teste E2E)`)
    await page.getByRole('button', { name: 'Salvar funil' }).click()
    await page.getByText('Funil salvo.').first().waitFor()
    await nav(page, 'Funil')
    await page.locator(`section[aria-label^="${first} (teste E2E): "]`).waitFor()
    // volta o nome original
    await page.goto(url(crmPath('configuracoes/funil')))
    await page.getByRole('textbox', { name: 'Nome da etapa 1' }).fill(first)
    await page.getByRole('button', { name: 'Salvar funil' }).click()
    await page.getByText('Funil salvo.').first().waitFor()
    await nav(page, 'Funil')
    await page.locator(`section[aria-label^="${first}: "]`).waitFor()

    // a etiqueta nova aparece no filtro de contatos
    await nav(page, 'Contatos')
    await page.getByRole('combobox', { name: 'Filtrar por etiqueta' }).locator('option', { hasText: `etiqueta-teste-e2e-${tag}` }).waitFor({ state: 'attached' })
  })

  step('equipe e convite: admin gera convite; pessoa cria conta (senha forte), confirma o e-mail e aceita; atendente vê a aba Equipe só leitura e não vê o que não pode', async () => {
    const page = ctx.page
    const email = `atendente.e2e.${tag.toLowerCase()}@teste.invalid`
    await page.goto(url(crmPath('configuracoes/equipe')))
    await page.getByLabel('E-mail da pessoa').fill(email)
    await page.getByLabel('Papel', { exact: true }).selectOption('atendente')
    await page.getByRole('button', { name: 'Gerar convite' }).click()
    await confirmPasswordIfAsked(page) // gerar convite exige login recente (v1.4)
    const link = await page.getByLabel('Link do convite').inputValue()
    assert.match(link, new RegExp(`${crmPath('convite/')}`))
    ctx.atendente = { email }

    // segunda pessoa, outro navegador
    const p2 = await newPage()
    ctx.atendente.page = p2
    await p2.goto(link)
    await p2.getByRole('heading', { name: 'Criar conta' }).waitFor()
    await p2.getByLabel('E-mail').fill(email)
    await p2.getByLabel('Senha', { exact: true }).fill('senha123456789')
    await p2.getByLabel('Repita a senha').fill('senha123456789')
    await p2.getByRole('button', { name: 'Criar conta' }).click()
    await p2.getByText('Informe o seu nome.').waitFor() // "Seu nome" é obrigatório
    await p2.getByText('Essa senha é muito comum. Escolha outra.').waitFor()
    const nome = `Atendente Teste E2E ${tag}`
    await p2.getByLabel(/Seu nome/).fill(nome)
    await p2.getByLabel('Senha', { exact: true }).fill(PASSWORD)
    await p2.getByLabel('Repita a senha').fill(PASSWORD)
    await p2.getByTestId('password-strength').getByText(/Boa|Forte/).waitFor()
    await p2.getByRole('button', { name: 'Criar conta' }).click()

    // e-mail não confirmado: CRM bloqueado (front) e API recusa (back)
    await p2.getByRole('heading', { name: 'Confirme o seu e-mail' }).waitFor()
    assert.ok(await lastOob(email, 'VERIFY_EMAIL'), 'o cadastro deveria pedir o e-mail de confirmação')
    const unverified = await api(await signInRest(email), 'GET', '/session')
    assert.equal(unverified.status, 403)
    assert.equal(unverified.body.code, 'email_not_verified')
    await p2.getByRole('button', { name: /Reenviar em \d+ s/ }).waitFor() // espera mínima entre envios
    await p2.getByRole('button', { name: 'Já confirmei' }).click()
    await p2.getByText(/Ainda não aparece como confirmado/).waitFor()

    await openVerifyLink(email)
    await p2.getByRole('button', { name: 'Já confirmei' }).click()
    await p2.getByRole('heading', { name: /convidou você/ }).waitFor()
    await p2.locator('dd', { hasText: 'Atendente' }).waitFor()
    assert.equal(await p2.getByLabel(/Seu nome/).inputValue(), nome, 'o nome da criação da conta já vem preenchido')
    await p2.getByRole('button', { name: 'Aceitar convite' }).click()
    await p2.getByRole('heading', { name: 'Convite aceito' }).waitFor()
    // o nome ficou na equipe (o admin vê) e no Auth
    const equipe = await api(await signInRest(ctx.admin.email), 'GET', '/members', { company: ctx.companyId })
    assert.equal(equipe.body.items.find((m) => m.email === email)?.displayName, nome)
    assert.equal(await authDisplayName(email), nome)
    await p2.getByRole('button', { name: 'Abrir o CRM' }).click()

    // o que o atendente NÃO vê/faz
    const navEl = p2.getByRole('navigation', { name: 'Navegação principal' })
    await navEl.getByRole('link', { name: 'Hoje', exact: true }).waitFor()
    for (const hidden of ['Auditoria', 'Importar CSV']) assert.equal(await navEl.getByRole('link', { name: hidden, exact: true }).count(), 0, `${hidden} visível ao atendente`)
    // Configurações: o atendente só consulta; a aba Equipe aparece em modo leitura (nome + papel, sem e-mail nem ações)
    await p2.goto(url(crmPath('configuracoes/geral')))
    const tabs = p2.getByRole('navigation', { name: 'Seções das configurações' })
    await tabs.getByRole('link', { name: 'Etiquetas' }).waitFor()
    await tabs.getByRole('link', { name: 'Equipe' }).click()
    const membrosCard = p2.locator('#crm-main ul', { hasText: nome })
    await membrosCard.getByText(nome).first().waitFor()
    await membrosCard.getByText('Administrador').first().waitFor()
    await membrosCard.getByText('Atendente').first().waitFor()
    assert.equal(((await membrosCard.textContent()) ?? '').includes('@'), false, 'aba Equipe mostrou e-mail ao atendente')
    assert.equal(await p2.getByRole('combobox').count(), 0, 'atendente pode mudar papel?')
    assert.equal(await p2.getByRole('button', { name: /^Remover/ }).count(), 0, 'atendente pode remover membro?')
    assert.equal(await p2.getByRole('button', { name: 'Gerar convite' }).count(), 0, 'atendente pode convidar?')
    assert.equal(await p2.getByText('Convites', { exact: true }).count(), 0, 'atendente vê convites?')
    // a API de membros devolve ao atendente uid + nome + papel (nenhum e-mail dos colegas)
    const tokenEquipe = await signInRest(email)
    const membros = await api(tokenEquipe, 'GET', '/members', { company: ctx.companyId })
    assert.equal(membros.status, 200)
    assert.ok(membros.body.items.length >= 2)
    assert.equal(JSON.stringify(membros.body).includes('@'), false, 'atendente recebeu e-mail de colega')
    assert.equal(membros.body.items.find((m) => m.displayName === nome)?.role, 'atendente')
    assert.ok(membros.body.items.some((m) => m.role === 'admin'))
    // e o servidor continua recusando as ações de equipe ao atendente
    const outro = membros.body.items.find((m) => m.role === 'admin')
    assert.equal((await api(tokenEquipe, 'GET', '/invites', { company: ctx.companyId })).status, 403)
    assert.equal((await api(tokenEquipe, 'POST', '/members/invite', { company: ctx.companyId, body: { email: 'pelo.atendente.e2e@teste.invalid', role: 'atendente' } })).status, 403)
    assert.equal((await api(tokenEquipe, 'PATCH', `/members/${outro.uid}`, { company: ctx.companyId, body: { role: 'atendente' } })).status, 403)
    assert.equal((await api(tokenEquipe, 'DELETE', `/members/${outro.uid}`, { company: ctx.companyId })).status, 403)
    await p2.goto(url(crmPath('auditoria')))
    await p2.getByText('Esta área não está disponível para o seu papel').first().waitFor()
    await p2.goto(url(crmPath('importar')))
    await p2.getByText('Esta área não está disponível para o seu papel').first().waitFor()
    const tokenAt = await signInRest(email)
    const del = await api(tokenAt, 'DELETE', `/contacts/${ctx.contactAId}`, { company: ctx.companyId })
    assert.ok([403, 404].includes(del.status), `atendente apagou contato? ${del.status}`)

    // o admin vê o novo membro na equipe
    await page.goto(url(crmPath('configuracoes/equipe')))
    await page.getByText(email).first().waitFor()
  })

  step('isolamento: pessoa de outra empresa não vê nada da empresa A, nem pelo endereço direto', async () => {
    const p = await newPage()
    await login(p, ctx.otherCompany.userEmail)
    await p.getByRole('navigation', { name: 'Navegação principal' }).waitFor()
    await nav(p, 'Contatos')
    await p.getByRole('searchbox', { name: 'Buscar contatos' }).fill('Teste E2E')
    await p.getByText(/Nenhum contato/).first().waitFor()
    assert.equal(await p.getByText(CONTACT_A).count(), 0)
    await p.goto(url(crmPath(`contatos/${ctx.contactAId}`)))
    await p.getByText(/Não encontrado|não encontrado/).first().waitFor()
    assert.equal(await p.getByText(CONTACT_A).count(), 0)
    // e pela API, com a empresa A no cabeçalho
    const t = await signInRest(ctx.otherCompany.userEmail)
    assert.equal((await api(t, 'GET', `/contacts/${ctx.contactAId}`, { company: ctx.companyId })).status, 403)
    await p.close()
  })

  step('segurança: "esqueci minha senha" neutro, login recente para ação sensível, inatividade e sair de todos os aparelhos', async () => {
    // 1) esqueci minha senha — resposta igual para conta existente e inexistente
    const email = ctx.atendente.email
    const p = await newPage()
    await p.goto(url(STACK.loginPath))
    await p.getByRole('button', { name: 'Esqueci minha senha' }).click()
    await p.getByLabel('E-mail').fill('ninguem.e2e@teste.invalid')
    await p.getByRole('button', { name: 'Enviar link' }).click()
    const neutral = p.getByText('Se houver uma conta com esse e-mail, enviamos um link', { exact: false })
    await neutral.waitFor()
    assert.equal(await lastOob('ninguem.e2e@teste.invalid', 'PASSWORD_RESET'), null)
    await p.getByLabel('E-mail').fill(email)
    await p.getByRole('button', { name: 'Enviar de novo' }).click()
    await neutral.waitFor()
    for (let i = 0; i < 20 && !(await lastOob(email, 'PASSWORD_RESET')); i++) await sleep(200)
    const NEW = 'Nova-senha-E2E-bateria-certa-41'
    await completePasswordReset(email, NEW)
    await p.getByRole('button', { name: 'Voltar para entrar' }).click()
    await p.getByLabel('E-mail').fill(email)
    await p.getByLabel('Senha', { exact: true }).fill(PASSWORD)
    await p.getByRole('button', { name: 'Entrar', exact: true }).click()
    await p.getByText('E-mail ou senha incorretos.').waitFor()
    await p.getByLabel('Senha', { exact: true }).fill(NEW)
    await p.getByRole('button', { name: 'Entrar', exact: true }).click()
    await p.getByRole('navigation', { name: 'Navegação principal' }).waitFor()
    await p.close()

    // 2) login recente: passado o prazo, exportar pede a senha (servidor recusa com reauth_required até confirmar)
    const page = await newPage()
    await login(page, ctx.admin.email)
    await ctx.enterCompany(page)
    await page.goto(ctx.contactAUrl)
    await page.getByRole('heading', { name: CONTACT_A }).waitFor()
    await sleep((RECENT_LOGIN_E2E_SEC + 2) * 1000)
    await page.getByRole('button', { name: 'Mais ações' }).click()
    const download = page.waitForEvent('download', { timeout: 30_000 })
    await page.getByRole('menuitem', { name: /Exportar dados/ }).click()
    const dialog = page.getByRole('dialog', { name: 'Confirme a sua senha' })
    await dialog.waitFor()
    await dialog.getByLabel('Sua senha').fill('senha-errada-e2e')
    await dialog.getByRole('button', { name: 'Confirmar' }).click()
    await dialog.getByText('E-mail ou senha incorretos.').waitFor()
    await dialog.getByLabel('Sua senha').fill(PASSWORD)
    await dialog.getByRole('button', { name: 'Confirmar' }).click()
    await dialog.waitFor({ state: 'hidden' })
    await download

    // 3) inatividade: último uso há mais de 8 h → ao voltar, sai e explica
    await page.evaluate(() => localStorage.setItem('crm:lastActivity', String(Date.now() - 9 * 3600_000)))
    await page.reload()
    await page.getByText('Sua sessão foi encerrada por falta de uso.', { exact: false }).waitFor()
    await page.getByRole('button', { name: 'Entrar', exact: true }).waitFor()

    // 4) sair de todos os aparelhos: o outro aparelho perde o acesso
    const other = await newPage()
    await login(other, ctx.admin.email)
    await ctx.enterCompany(other)
    await login(page, ctx.admin.email)
    await ctx.enterCompany(page)
    await page.getByRole('button', { name: 'Conta e preferências' }).first().click()
    await page.getByRole('menuitem', { name: 'Sair de todos os aparelhos' }).click()
    await page.getByRole('dialog', { name: 'Sair de todos os aparelhos?' }).getByRole('button', { name: 'Sair de todos' }).click()
    await confirmPasswordIfAsked(page)
    await page.getByText('Você saiu de todos os aparelhos.', { exact: false }).waitFor()
    await other.reload()
    await other.getByText(/Sua sessão expirou|Entre de novo|Entrar/).first().waitFor()
    assert.equal(await other.getByRole('navigation', { name: 'Navegação principal' }).count(), 0)
    // a página antiga do admin também perdeu o acesso; quem vier depois usa uma nova
    await ctx.page.close()
    await other.close()
    ctx.page = page
    await login(page, ctx.admin.email)
    await ctx.enterCompany(page)
  })
}
