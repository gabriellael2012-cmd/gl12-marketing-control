import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { lastCompanyKey } from '../context/crm-context'
import { baseRoutes, company, contact, deal, json, pipeline, renderCrm, session, settings, TEST_USER } from './utils'

describe('Novo contato', () => {
  it('mostra os erros obrigatórios e não envia nada ao servidor', async () => {
    const user = userEvent.setup()
    const { find } = renderCrm({ routes: { ...baseRoutes() }, path: '/crm/contatos/novo' })
    await user.click(await screen.findByRole('button', { name: 'Salvar contato' }))
    expect(await screen.findByText('Informe o nome.')).toBeInTheDocument()
    expect(screen.getByText('Escolha por onde o contato chegou.')).toBeInTheDocument()
    expect(screen.getByText('Informe se a pessoa autorizou o contato comercial.')).toBeInTheDocument()
    expect(find('POST', '/contacts')).toHaveLength(0)
    expect(screen.getByLabelText(/^Nome/)).toHaveFocus()
  })

  it('envia os dados normalizados e abre o contato criado', async () => {
    const user = userEvent.setup()
    const created = contact(77, { name: 'Contato Teste Novo' })
    const { find } = renderCrm({
      routes: {
        ...baseRoutes(),
        'POST /contacts': created,
        'GET /contacts/:id': created,
        'GET /contacts/:id/activities': { items: [] },
        'GET /deals': { items: [], next: null },
        'GET /tasks': { items: [] },
      },
      path: '/crm/contatos/novo',
    })
    await user.type(await screen.findByLabelText(/^Nome/), 'Contato Teste Novo')
    await user.type(screen.getByLabelText(/Telefone/), '(11) 91234-5678')
    await user.click(screen.getByRole('radio', { name: 'Instagram' }))
    await user.click(screen.getByRole('radio', { name: 'Sim, autorizou' }))
    await user.type(screen.getByLabelText(/Como \/ onde foi obtido/), 'Pediu orçamento no direct (teste)')
    await user.click(screen.getByRole('button', { name: 'Salvar contato' }))
    await waitFor(() => expect(find('POST', '/contacts')).toHaveLength(1))
    expect(find('POST', '/contacts')[0]!.body).toMatchObject({
      name: 'Contato Teste Novo',
      phone: '5511912345678',
      channel: 'instagram',
      ownerId: TEST_USER.uid,
      consent: { given: true, text: 'Pediu orçamento no direct (teste)' },
    })
    expect(await screen.findByRole('heading', { name: 'Contato Teste Novo' })).toBeInTheDocument()
  })

  it('409 de duplicado oferece abrir o contato existente', async () => {
    const user = userEvent.setup()
    renderCrm({
      routes: { ...baseRoutes(), 'POST /contacts': () => json(409, { error: 'Já existe um contato com este telefone.', duplicateOf: 'ct-existente' }) },
      path: '/crm/contatos/novo',
    })
    await user.type(await screen.findByLabelText(/^Nome/), 'Contato Teste Duplicado')
    await user.click(screen.getByRole('radio', { name: 'Site' }))
    await user.click(screen.getByRole('radio', { name: 'Não autorizou' }))
    await user.type(screen.getByLabelText(/Como \/ onde foi obtido/), 'Teste')
    await user.click(screen.getByRole('button', { name: 'Salvar contato' }))
    expect(await screen.findByText('Já existe um contato com este telefone.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Abrir o contato existente/ })).toHaveAttribute('href', '/crm/contatos/ct-existente')
  })
})

describe('Funil (kanban)', () => {
  const routes = (moveHandler: () => unknown) => ({
    ...baseRoutes(),
    'GET /deals': { items: [deal(1)], next: null },
    'GET /deals/:id': deal(1),
    'PATCH /deals/:id/stage': moveHandler,
    'GET /suggestions': { items: [] },
    'GET /dashboard': () => json(500, {}),
  })

  const column = (name: RegExp) => screen.getByRole('listitem', { name })

  it('move pelo menu "Mover para…" na hora (otimista) e volta se o servidor recusar', async () => {
    const user = userEvent.setup()
    let release: (v: unknown) => void = () => {}
    const pending = new Promise((r) => (release = r))
    const { find } = renderCrm({ routes: routes(async () => { await pending; return json(500, { error: 'falha interna' }) }), path: '/crm/funil' })

    await screen.findByText('Negócio Teste 1')
    expect(within(column(/^Etapa Teste A/)).getByText('Negócio Teste 1')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Mover Negócio Teste 1 para outra etapa' }))
    await user.click(screen.getByRole('menuitem', { name: /Etapa Teste B/ }))

    // otimista: já aparece na nova coluna antes da resposta
    await waitFor(() => expect(within(column(/^Etapa Teste B/)).getByText('Negócio Teste 1')).toBeInTheDocument())
    expect(find('PATCH', '/deals/d1/stage')[0]!.body).toEqual({ stageId: 's2' })

    release(null)
    // erro: volta para a coluna original e avisa
    await waitFor(() => expect(within(column(/^Etapa Teste A/)).getByText('Negócio Teste 1')).toBeInTheDocument())
    expect(within(column(/^Etapa Teste B/)).queryByText('Negócio Teste 1')).not.toBeInTheDocument()
    expect(await screen.findByText(/Não foi possível mover “Negócio Teste 1”/)).toBeInTheDocument()
  })

  it('mover para "perdido" pede o motivo antes de enviar', async () => {
    const user = userEvent.setup()
    const { find } = renderCrm({ routes: routes(() => deal(1, { stageId: 'lost', status: 'lost', lostReason: 'Motivo Teste 1' })), path: '/crm/funil' })
    await screen.findByText('Negócio Teste 1')
    await user.click(screen.getByRole('button', { name: 'Mover Negócio Teste 1 para outra etapa' }))
    await user.click(screen.getByRole('menuitem', { name: /Perdido Teste/ }))
    const dialog = await screen.findByRole('dialog', { name: /Mover para “Perdido Teste”/ })
    expect(find('PATCH', '/deals/d1/stage')).toHaveLength(0)
    await user.click(within(dialog).getByRole('button', { name: 'Marcar como perdido' }))
    expect(await within(dialog).findByText('Informe o motivo da perda.')).toBeInTheDocument()
    await user.selectOptions(within(dialog).getByLabelText(/Motivo/), 'Motivo Teste 1')
    await user.click(within(dialog).getByRole('button', { name: 'Marcar como perdido' }))
    await waitFor(() => expect(find('PATCH', '/deals/d1/stage')).toHaveLength(1))
    expect(find('PATCH', '/deals/d1/stage')[0]!.body).toEqual({ stageId: 'lost', lostReason: 'Motivo Teste 1' })
  })

  it('mostra valor em R$ e esconde para atendente quando a empresa pede', async () => {
    const { unmount } = renderCrm({ routes: routes(() => ({})), path: '/crm/funil' })
    expect((await screen.findAllByText(/R\$\s1\.500,00/)).length).toBeGreaterThan(0)
    unmount()
    renderCrm({ routes: { ...routes(() => ({})), 'GET /session': session([company('c1', 'atendente')]), 'GET /settings': settings({ hideValuesFromAtendente: true }) }, path: '/crm/funil' })
    await screen.findByText('Negócio Teste 1')
    expect(screen.queryByText(/R\$/)).not.toBeInTheDocument()
  })
})

describe('Permissões escondem ações', () => {
  const contactRoutes = (role: 'admin' | 'gestor' | 'atendente') => ({
    ...baseRoutes(role),
    'GET /contacts/:id': contact(1),
    'GET /contacts/:id/activities': { items: [] },
    'GET /deals': { items: [], next: null },
    'GET /tasks': { items: [] },
  })

  it('atendente não vê Importar, Auditoria, exportar nem apagar', async () => {
    const user = userEvent.setup()
    renderCrm({ routes: { ...contactRoutes('atendente'), 'GET /contacts': { items: [contact(1)], next: null } }, path: '/crm/contatos/ct1' })
    await screen.findByRole('heading', { name: 'Contato Teste 1' })
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })
    expect(within(nav).getByText('Contatos')).toBeInTheDocument()
    expect(within(nav).queryByText('Importar CSV')).not.toBeInTheDocument()
    expect(within(nav).queryByText('Auditoria')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Mais ações' })).not.toBeInTheDocument()
    // o atalho de importar some também da lista de contatos
    await user.click(within(nav).getByText('Contatos'))
    expect(await screen.findByRole('heading', { name: 'Contatos' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Importar CSV/ })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Novo contato/ }).length).toBeGreaterThan(0)
  })

  it('gestor exporta mas não apaga; admin tem os dois', async () => {
    const user = userEvent.setup()
    const { unmount } = renderCrm({ routes: contactRoutes('gestor'), path: '/crm/contatos/ct1' })
    await screen.findByRole('heading', { name: 'Contato Teste 1' })
    await user.click(screen.getByRole('button', { name: 'Mais ações' }))
    expect(screen.getByRole('menuitem', { name: /Exportar dados/ })).toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: /Apagar contato/ })).not.toBeInTheDocument()
    unmount()

    renderCrm({ routes: contactRoutes('admin'), path: '/crm/contatos/ct1' })
    await screen.findByRole('heading', { name: 'Contato Teste 1' })
    await user.click(screen.getByRole('button', { name: 'Mais ações' }))
    await user.click(screen.getByRole('menuitem', { name: /Apagar contato/ }))
    const dialog = await screen.findByRole('dialog', { name: /Apagar contato definitivamente/ })
    const confirm = within(dialog).getByRole('button', { name: 'Apagar para sempre' })
    expect(confirm).toBeDisabled()
    await user.type(within(dialog).getByLabelText(/Para confirmar/), 'Contato Teste 1')
    expect(confirm).toBeEnabled()
  })

  it('tela de auditoria bloqueada para quem não é admin', async () => {
    renderCrm({ routes: { ...baseRoutes('gestor') }, path: '/crm/auditoria' })
    expect(await screen.findByText('Esta área não está disponível para o seu papel')).toBeInTheDocument()
  })
})

describe('Estados vazios honestos', () => {
  it('lista de contatos vazia convida a adicionar ou importar (sem dados de exemplo)', async () => {
    renderCrm({ routes: { ...baseRoutes(), 'GET /contacts': { items: [], next: null } }, path: '/crm/contatos' })
    expect(await screen.findByText('Nenhum contato ainda')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Adicionar contato/ })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Importar CSV/ }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('Hoje sem tarefas nem sugestões', async () => {
    renderCrm({ routes: { ...baseRoutes(), 'GET /tasks': { items: [] }, 'GET /suggestions': { items: [] } }, path: '/crm' })
    expect(await screen.findByText('Nada para hoje')).toBeInTheDocument()
    expect(await screen.findByText('Nenhuma sugestão agora')).toBeInTheDocument()
  })

  it('erro ao carregar mostra "Tentar de novo" e recarrega', async () => {
    const user = userEvent.setup()
    let n = 0
    renderCrm({ routes: { ...baseRoutes(), 'GET /contacts': () => (++n === 1 ? json(500, {}) : { items: [contact(1)], next: null }) }, path: '/crm/contatos' })
    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }))
    expect((await screen.findAllByText('Contato Teste 1')).length).toBeGreaterThan(0)
  })
})

describe('Próximas melhores ações', () => {
  it('mostra motivo e rascunho; aceitar envia a decisão e tira da lista', async () => {
    const user = userEvent.setup()
    const sug = {
      key: 'deal_stale:d1:s1',
      rule: 'deal_stale',
      reason: 'Parado há 4 dias em Etapa Teste A',
      action: 'Mandar um lembrete (teste)',
      contactId: 'ct1',
      contactName: 'Contato Teste 1',
      messageDraft: 'Olá, Contato Teste 1!',
      whatsappUrl: 'https://wa.me/5511900000000?text=Ol%C3%A1',
      priority: 1,
      createdFor: '2026-12-17',
    }
    let decided = false
    const { find } = renderCrm({
      routes: {
        ...baseRoutes(),
        'GET /tasks': { items: [] },
        'GET /suggestions': () => ({ items: decided ? [] : [sug] }),
        'PATCH /suggestions/:key': () => {
          decided = true
          return { ok: true }
        },
      },
      path: '/crm',
    })
    expect(await screen.findByText('Parado há 4 dias em Etapa Teste A', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('Olá, Contato Teste 1!')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Abrir no WhatsApp/ })).toHaveAttribute('href', sug.whatsappUrl)
    await user.click(screen.getByRole('button', { name: 'Aceitar' }))
    await waitFor(() => expect(find('PATCH', '/suggestions/deal_stale:d1:s1')).toHaveLength(1))
    expect(find('PATCH', '/suggestions/deal_stale:d1:s1')[0]!.body).toEqual({ action: 'accept' })
    await waitFor(() => expect(screen.queryByText('Mandar um lembrete (teste)')).not.toBeInTheDocument())
  })

  it('ignora link de WhatsApp que não seja wa.me', async () => {
    renderCrm({
      routes: {
        ...baseRoutes(),
        'GET /tasks': { items: [] },
        'GET /suggestions': { items: [{ key: 'k', rule: 'task_overdue', reason: 'Teste', action: 'Ação Teste', messageDraft: 'x', whatsappUrl: 'https://exemplo.test/phish', priority: 2, createdFor: '2026-12-17' }] },
      },
      path: '/crm',
    })
    await screen.findByText('Ação Teste')
    expect(screen.queryByRole('link', { name: /Abrir no WhatsApp/ })).not.toBeInTheDocument()
  })
})

describe('Seletor de empresa', () => {
  const two = [company('c1', 'admin', 'Empresa Teste Um'), company('c2', 'atendente', 'Empresa Teste Dois')]

  it('pede para escolher, lembra a escolha e manda X-Company-Id', async () => {
    const user = userEvent.setup()
    const routes = { ...baseRoutes('admin', two), 'GET /tasks': { items: [] }, 'GET /suggestions': { items: [] } }
    const first = renderCrm({ routes, path: '/crm' })
    expect(await screen.findByRole('heading', { name: 'Escolha a empresa' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Empresa Teste Dois/ }))
    expect(await screen.findByRole('heading', { name: 'Hoje' })).toBeInTheDocument()
    expect(localStorage.getItem(lastCompanyKey('privado', TEST_USER.uid))).toBe('c2')
    await waitFor(() => expect(first.find('GET', '/tasks').length).toBeGreaterThan(0))
    expect(first.find('GET', '/tasks')[0]!.headers['X-Company-Id']).toBe('c2')
    first.unmount()

    // próxima visita: entra direto na última empresa
    const again = renderCrm({ routes, path: '/crm' })
    expect(await screen.findByRole('heading', { name: 'Hoje' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Escolha a empresa' })).not.toBeInTheDocument()
    await waitFor(() => expect(again.find('GET', '/suggestions').length).toBeGreaterThan(0))
    expect(again.find('GET', '/suggestions')[0]!.headers['X-Company-Id']).toBe('c2')
  })

  it('sem empresa: explica como entrar (convite)', async () => {
    renderCrm({ routes: { 'GET /session': session([]) }, path: '/crm' })
    expect(await screen.findByText('Você ainda não faz parte de nenhuma empresa')).toBeInTheDocument()
  })

  it('403 na sessão mostra acesso não liberado com opção de sair', async () => {
    const user = userEvent.setup()
    const { signOut } = renderCrm({ routes: { 'GET /session': () => json(403, { error: 'Usuário sem empresa ou papel definido.' }) }, path: '/crm' })
    expect(await screen.findByText('Seu acesso ao CRM ainda não foi liberado')).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'Sair' }).at(-1)!)
    expect(signOut).toHaveBeenCalled()
  })
})

describe('Importar CSV', () => {
  it('lê o cabeçalho, sugere colunas, mostra prévia com erros e duplicados e grava só as válidas', async () => {
    const user = userEvent.setup()
    const rows = [
      { row: 2, ok: true, errors: [], data: { name: 'Contato Teste 1', phone: '5511900000001', channel: 'site', consent: { given: true, text: 'Lista de teste' } } },
      { row: 3, ok: false, errors: ['Nome é obrigatório.'] },
      { row: 4, ok: false, errors: [], duplicateOf: { contactId: 'ct9' }, data: { name: 'Contato Teste 9', channel: 'site', consent: { given: true, text: 'Lista de teste' } } },
    ]
    const { find } = renderCrm({
      routes: {
        ...baseRoutes(),
        'POST /contacts/import/preview': { columns: ['Nome', 'Celular'], rows, validCount: 1, invalidCount: 1, duplicateCount: 1 },
        'POST /contacts/import/commit': { created: 1, skipped: 0, errors: [] },
      },
      path: '/crm/importar',
    })
    const file = new File(['Nome;Celular\nContato Teste 1;11900000001\n;\nContato Teste 9;11900000009\n'], 'contatos-teste.csv', { type: 'text/csv' })
    await user.upload(await screen.findByLabelText('Escolher arquivo CSV'), file)

    expect(await screen.findByText('contatos-teste.csv')).toBeInTheDocument()
    expect(screen.getByLabelText(/^Nome/)).toHaveValue('Nome')
    expect(screen.getByLabelText(/Telefone \/ WhatsApp/)).toHaveValue('Celular')

    await user.click(screen.getByRole('button', { name: 'Ver prévia' }))
    expect(await screen.findByText('Escolha o canal de origem desses contatos.')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText(/Canal de origem/), 'site')
    await user.type(screen.getByLabelText(/Como \/ onde o consentimento/), 'Lista de teste')
    await user.click(screen.getByRole('button', { name: 'Ver prévia' }))

    await waitFor(() => expect(find('POST', '/contacts/import/preview')).toHaveLength(1))
    expect(find('POST', '/contacts/import/preview')[0]!.body).toMatchObject({ mapping: { name: 'Nome', phone: 'Celular' }, defaults: { channel: 'site', consentGiven: true, consentText: 'Lista de teste' } })
    expect(await screen.findByText('Nome é obrigatório.')).toBeInTheDocument()
    expect(screen.getByText('Já existe no CRM.', { exact: false })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Importar 1 contato' }))
    await waitFor(() => expect(find('POST', '/contacts/import/commit')).toHaveLength(1))
    expect(find('POST', '/contacts/import/commit')[0]!.body).toEqual({ rows: [rows[0]!.data], skipDuplicates: true })
    expect(await screen.findByText('Importação concluída')).toBeInTheDocument()
  })

  it('recusa arquivo que não é CSV', async () => {
    const user = userEvent.setup({ applyAccept: false })
    renderCrm({ routes: { ...baseRoutes() }, path: '/crm/importar' })
    await user.upload(await screen.findByLabelText('Escolher arquivo CSV'), new File(['x'], 'planilha.xlsx', { type: 'application/octet-stream' }))
    expect(await screen.findByText(/Escolha um arquivo \.csv/)).toBeInTheDocument()
  })
})

describe('Configurações do funil', () => {
  it('exige etapas de andamento, ganho e perda', async () => {
    const user = userEvent.setup()
    const { find } = renderCrm({ routes: { ...baseRoutes(), 'PUT /pipelines/:id': pipeline }, path: '/crm/configuracoes/funil' })
    const kind = await screen.findByLabelText('Tipo da etapa Ganho Teste')
    await user.selectOptions(kind, 'open')
    await user.click(screen.getByRole('button', { name: 'Salvar funil' }))
    expect(await screen.findByText(/precisa de ao menos uma etapa em andamento, uma de ganho e uma de perda/)).toBeInTheDocument()
    expect(find('PUT', '/pipelines/p1')).toHaveLength(0)
    await user.selectOptions(kind, 'won')
    await user.click(screen.getByRole('button', { name: 'Subir Etapa Teste B' }))
    await user.click(screen.getByRole('button', { name: 'Salvar funil' }))
    await waitFor(() => expect(find('PUT', '/pipelines/p1')).toHaveLength(1))
    expect((find('PUT', '/pipelines/p1')[0]!.body as { stages: Array<{ id: string }> }).stages.map((s) => s.id)).toEqual(['s2', 's1', 'won', 'lost'])
  })
})
