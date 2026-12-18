import { focusManager } from '@tanstack/react-query'
import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { AUTO_SEARCH_PAGES } from '../screens/Contacts'
import { TEST_USER, baseRoutes, contact, renderCrm, type MockReq } from './utils'

/** Lista de contatos: páginas vazias com `next` (teto de leitura do servidor) e custo de leitura. */
describe('Lista de contatos com filtros combinados', () => {
  afterEach(() => focusManager.setFocused(undefined))

  it('página vazia com "next": continua procurando sozinha e mostra o que achar (nunca "Nenhum contato encontrado")', async () => {
    const pages: Record<string, object> = {
      '': { items: [], next: 'cursor-teste-1' },
      'cursor-teste-1': { items: [], next: 'cursor-teste-2' },
      'cursor-teste-2': { items: [contact(1)], next: null },
    }
    const { find } = renderCrm({ routes: { ...baseRoutes(), 'GET /contacts': (req: MockReq) => pages[req.query.get('after') ?? ''] }, path: '/crm/contatos?canal=whatsapp&etiqueta=vip' })
    expect((await screen.findAllByText('Contato Teste 1')).length).toBeGreaterThan(0)
    expect(find('GET', '/contacts')).toHaveLength(3)
    expect(screen.queryByText('Nenhum contato encontrado')).not.toBeInTheDocument()
  })

  it(`sem achar nada em ${AUTO_SEARCH_PAGES} páginas: "Ainda não encontramos" + "Continuar procurando" (mais ${AUTO_SEARCH_PAGES})`, async () => {
    const user = userEvent.setup()
    let n = 0
    const { find } = renderCrm({ routes: { ...baseRoutes(), 'GET /contacts': () => ({ items: [], next: `cursor-teste-${++n}` }) }, path: '/crm/contatos?canal=whatsapp&etiqueta=vip' })
    expect(await screen.findByText('Ainda não encontramos')).toBeInTheDocument()
    expect(find('GET', '/contacts')).toHaveLength(AUTO_SEARCH_PAGES)
    expect(screen.queryByText('Nenhum contato encontrado')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Continuar procurando' }))
    await waitFor(() => expect(find('GET', '/contacts')).toHaveLength(2 * AUTO_SEARCH_PAGES))
    expect(await screen.findByText('Ainda não encontramos')).toBeInTheDocument()
    expect(screen.queryByText('Nenhum contato encontrado')).not.toBeInTheDocument()
  })

  it('enquanto procura mostra "Procurando…"; sem "next" e sem resultado mostra "Nenhum contato encontrado"', async () => {
    let release: () => void = () => {}
    const gate = new Promise<void>((r) => { release = r })
    renderCrm({
      routes: {
        ...baseRoutes(),
        'GET /contacts': async (req: MockReq) => {
          if (!req.query.get('after')) return { items: [], next: 'cursor-teste-1' }
          await gate
          return { items: [], next: null }
        },
      },
      path: '/crm/contatos?canal=whatsapp',
    })
    expect(await screen.findByText('Procurando…')).toBeInTheDocument()
    release()
    expect(await screen.findByText('Nenhum contato encontrado')).toBeInTheDocument()
  })

  it('voltar o foco para a janela não recarrega a lista; criar contato atualiza a lista', async () => {
    const user = userEvent.setup()
    const created = contact(77, { name: 'Contato Teste Novo' })
    let list = [contact(1)]
    const { find, queryClient } = renderCrm({
      routes: {
        ...baseRoutes(),
        'GET /contacts': () => ({ items: list, next: null }),
        'POST /contacts': () => { list = [contact(1), created]; return created },
        'GET /contacts/:id': created,
        'GET /contacts/:id/activities': { items: [] },
        'GET /deals': { items: [], next: null },
        'GET /tasks': { items: [] },
      },
      path: '/crm/contatos',
    })
    expect((await screen.findAllByText('Contato Teste 1')).length).toBeGreaterThan(0)
    expect(find('GET', '/contacts')).toHaveLength(1)
    // a consulta da lista desliga o recarregamento por foco e fica "fresca" por 2 min
    const q = queryClient.getQueryCache().findAll({ queryKey: ['crm'] }).find((x) => x.queryKey.includes('contacts'))!
    expect(q.options).toMatchObject({ refetchOnWindowFocus: false, staleTime: 120_000 })
    // mesmo vencida, voltar o foco não recarrega
    act(() => { q.setState({ dataUpdatedAt: 0 }) })
    act(() => { focusManager.setFocused(false) })
    act(() => { focusManager.setFocused(true) })
    await new Promise((r) => setTimeout(r, 50))
    expect(find('GET', '/contacts')).toHaveLength(1)

    await user.click(screen.getAllByRole('button', { name: 'Novo contato' })[0]!)
    await user.type(await screen.findByLabelText(/^Nome/), 'Contato Teste Novo')
    await user.click(screen.getByRole('radio', { name: 'Instagram' }))
    await user.click(screen.getByRole('radio', { name: 'Sim, autorizou' }))
    await user.type(screen.getByLabelText(/Como \/ onde foi obtido/), 'Teste de atualização da lista')
    await user.click(screen.getByRole('button', { name: 'Salvar contato' }))
    await waitFor(() => expect(find('POST', '/contacts')).toHaveLength(1))
    await user.click((await screen.findAllByRole('link', { name: 'Contatos' }))[0]!)
    expect((await screen.findAllByText('Contato Teste Novo')).length).toBeGreaterThan(0)
    expect(find('GET', '/contacts').length).toBeGreaterThanOrEqual(2)
  })
})

describe('Nome dos colegas para o atendente', () => {
  it('colega sem nome aparece pelo e-mail mascarado (nunca "Outro membro" nem o e-mail inteiro)', async () => {
    renderCrm({
      routes: {
        ...baseRoutes('atendente'),
        'GET /members': { items: [{ uid: 'uid-sem-nome', displayName: null, emailHint: 's•••@exemplo.test' }, { uid: 'uid-com-nome', displayName: 'Colega Teste' }] },
        'GET /contacts': { items: [contact(1, { ownerId: 'uid-sem-nome' }), contact(2, { ownerId: 'uid-com-nome' })], next: null },
      },
      path: '/crm/contatos',
    })
    expect((await screen.findAllByText('s•••@exemplo.test')).length).toBeGreaterThan(0)
    expect(screen.getAllByText('Colega Teste').length).toBeGreaterThan(0)
    expect(screen.queryByText('Outro membro')).not.toBeInTheDocument()
  })
})

describe('Aba Equipe para o atendente (só leitura)', () => {
  const equipe = {
    items: [
      { uid: 'uid-adm', displayName: 'Admin Teste', role: 'admin' },
      { uid: 'uid-ges', displayName: 'Gestora Teste', role: 'gestor' },
      { uid: 'uid-sem-nome', displayName: null, role: 'atendente', emailHint: 's•••@exemplo.test' },
      { uid: TEST_USER.uid, displayName: TEST_USER.displayName, role: 'atendente' },
    ],
  }

  it('mostra nome e papel de cada membro, sem e-mail e sem nenhuma ação de equipe', async () => {
    const { calls } = renderCrm({ routes: { ...baseRoutes('atendente'), 'GET /members': equipe }, path: '/crm/configuracoes/equipe' })
    expect(await screen.findByRole('link', { name: 'Equipe' })).toBeInTheDocument()
    expect(await screen.findByText('Gestora Teste')).toBeInTheDocument()
    const lista = screen.getByText('Gestora Teste').closest('ul')!
    expect(within(lista).getByText('Admin Teste')).toBeInTheDocument()
    expect(within(lista).getByText('Administrador')).toBeInTheDocument()
    expect(within(lista).getByText('Gestor')).toBeInTheDocument()
    expect(within(lista).getAllByText('Atendente')).toHaveLength(2)
    // conta antiga sem nome: e-mail mascarado; nunca um e-mail inteiro
    expect(within(lista).getByText('s•••@exemplo.test')).toBeInTheDocument()
    expect(lista.textContent).not.toMatch(/[A-Za-z0-9._-]@exemplo\.test/)
    expect(screen.getByText(/Só um administrador convida, muda papéis ou remove pessoas/)).toBeInTheDocument()
    // nada de convidar, mudar papel, remover nem lista de convites
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Remover/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Gerar convite/ })).not.toBeInTheDocument()
    expect(screen.queryByText('Convites')).not.toBeInTheDocument()
    expect(calls.some((c) => c.path === '/invites')).toBe(false)
  })

  it('admin continua vendo e-mail, troca de papel, remover e convites', async () => {
    renderCrm({
      routes: {
        ...baseRoutes('admin'),
        'GET /members': { items: [{ uid: TEST_USER.uid, email: TEST_USER.email, displayName: TEST_USER.displayName, role: 'admin' }, { uid: 'uid-ges', email: 'gestora@exemplo.test', displayName: 'Gestora Teste', role: 'gestor' }] },
        'GET /invites': { items: [] },
      },
      path: '/crm/configuracoes/equipe',
    })
    expect(await screen.findByText('gestora@exemplo.test')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Papel de Gestora Teste' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Remover Gestora Teste' })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /Gerar convite/ })).toBeInTheDocument()
  })
})
