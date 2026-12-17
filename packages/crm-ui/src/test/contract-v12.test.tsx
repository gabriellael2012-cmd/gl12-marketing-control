import type { InvitePreview, PlatformCompany } from '@gl12/crm-contract'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { rowStatus, rowsToCommit } from '../lib/import'
import { baseRoutes, deal, json, renderCrm, session, TEST_USER } from './utils'

/** Contrato v1.2: prévia do convite, lista de empresas da plataforma, apagar valor do negócio, situação das linhas importadas. */

const preview = (over: Partial<InvitePreview> = {}): InvitePreview => ({
  companyId: 'c9',
  companyName: 'Empresa Teste Convite',
  branding: { displayName: 'Marca Teste Convite', primaryColor: '#0F766E' },
  role: 'atendente',
  expiresAt: '2026-12-24T12:00:00.000Z',
  emailHint: 'u•••@exemplo.test',
  status: 'pending',
  ...over,
})

describe('Aceitar convite com prévia (GET /invites/:code)', () => {
  it('mostra empresa, cor, papel, validade e e-mail mascarado antes de aceitar; aceita e abre o CRM', async () => {
    const user = userEvent.setup()
    const { find } = renderCrm({
      routes: { ...baseRoutes('admin', []), 'GET /session': session([]), 'GET /invites/:code': preview(), 'POST /invites/:code/accept': json(200, { companyId: 'c9', role: 'atendente' }) },
      path: '/crm/convite/CODIGO-TESTE-1',
    })
    expect(await screen.findByRole('heading', { name: 'Marca Teste Convite convidou você' })).toBeInTheDocument()
    expect(screen.getByText('Empresa Teste Convite')).toBeInTheDocument()
    expect(screen.getByText('Atendente')).toBeInTheDocument()
    expect(screen.getByText('u•••@exemplo.test')).toBeInTheDocument()
    expect(screen.getByTestId('invite-brand-bar')).toHaveStyle({ background: '#0F766E' })
    expect(find('POST', '/invites/CODIGO-TESTE-1/accept')).toHaveLength(0) // nada é aceito sem clique
    await user.click(screen.getByRole('button', { name: 'Aceitar convite' }))
    expect(await screen.findByRole('heading', { name: 'Convite aceito' })).toBeInTheDocument()
    expect(find('POST', '/invites/CODIGO-TESTE-1/accept')).toHaveLength(1)
    expect(find('POST', '/invites/CODIGO-TESTE-1/accept')[0]!.body).toEqual({ displayName: TEST_USER.displayName }) // nome da conta, já preenchido
  })

  it('"Seu nome" é obrigatório e validado antes de aceitar; vai no corpo do aceite', async () => {
    const user = userEvent.setup()
    const { find } = renderCrm({
      routes: { ...baseRoutes('admin', []), 'GET /session': session([]), 'GET /invites/:code': preview(), 'POST /invites/:code/accept': json(200, { companyId: 'c9', role: 'atendente' }) },
      path: '/crm/convite/CODIGO-TESTE-1',
      config: { user: { ...TEST_USER, displayName: null } },
    })
    const nome = await screen.findByLabelText(/Seu nome/)
    expect(nome).toHaveValue('')
    await user.click(screen.getByRole('button', { name: 'Aceitar convite' }))
    expect(await screen.findByText('Informe o seu nome.')).toBeInTheDocument()
    await user.type(nome, '123')
    await user.click(screen.getByRole('button', { name: 'Aceitar convite' }))
    expect(await screen.findByText('O nome precisa ter letras.')).toBeInTheDocument()
    expect(find('POST', '/invites/CODIGO-TESTE-1/accept')).toHaveLength(0)
    await user.clear(nome)
    await user.type(nome, ' Nova   Pessoa Teste ')
    await user.click(screen.getByRole('button', { name: 'Aceitar convite' }))
    expect(await screen.findByRole('heading', { name: 'Convite aceito' })).toBeInTheDocument()
    expect(find('POST', '/invites/CODIGO-TESTE-1/accept')[0]!.body).toEqual({ displayName: 'Nova Pessoa Teste' })
  })

  it.each([
    [{ blocker: 'other_email' as const }, /o convite é para u•••@exemplo\.test/],
    [{ blocker: 'email_not_verified' as const }, /Seu e-mail ainda não foi confirmado/],
    [{ status: 'expired' as const }, /Este convite venceu/],
    [{ status: 'revoked' as const }, /foi cancelado pelo administrador/],
  ])('quando não dá para aceitar (%o), explica e não mostra o botão de aceitar', async (over, text) => {
    renderCrm({ routes: { ...baseRoutes('admin', []), 'GET /session': session([]), 'GET /invites/:code': preview(over) }, path: '/crm/convite/CODIGO-TESTE-2' })
    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Aceitar convite' })).not.toBeInTheDocument()
  })

  it('código inexistente: avisa que o convite não foi encontrado', async () => {
    renderCrm({ routes: { ...baseRoutes('admin', []), 'GET /invites/:code': json(404, { error: 'Convite não encontrado.' }) }, path: '/crm/convite/NAO-EXISTE' })
    expect(await screen.findByRole('heading', { name: 'Convite não encontrado' })).toBeInTheDocument()
  })
})

describe('Administração da plataforma (GET /platform/companies)', () => {
  const companies: PlatformCompany[] = [
    { id: 'pt-1', name: 'Empresa Teste Um', branding: { displayName: 'Empresa Teste Um', primaryColor: '#B45309' }, createdAt: '2026-12-17T13:00:00.000Z', memberCount: 0, pendingInvites: 1 },
    { id: 'pt-2', name: 'Empresa Teste Dois', branding: { displayName: 'Empresa Teste Dois', primaryColor: '#0F766E' }, createdAt: '2026-12-16T13:00:00.000Z', memberCount: 3, pendingInvites: 0 },
  ]

  it('lista as empresas com membros e convites pendentes', async () => {
    renderCrm({ routes: { ...baseRoutes('admin', []), 'GET /session': session([], { edition: 'universal', isPlatformAdmin: true }), 'GET /platform/companies': { items: companies } }, path: '/crm/plataforma', edition: 'universal' })
    const list = await screen.findByRole('list', { name: 'Empresas da plataforma' })
    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(within(items[0]!).getByText('Empresa Teste Um')).toBeInTheDocument()
    expect(within(items[0]!).getByText('Ninguém entrou ainda')).toBeInTheDocument()
    expect(within(items[0]!).getByText('1 convite pendente')).toBeInTheDocument()
    expect(within(items[1]!).getByText('3 pessoas')).toBeInTheDocument()
  })

  it('sem empresas: estado vazio honesto', async () => {
    renderCrm({ routes: { ...baseRoutes('admin', []), 'GET /session': session([], { edition: 'universal', isPlatformAdmin: true }), 'GET /platform/companies': { items: [] } }, path: '/crm/plataforma', edition: 'universal' })
    expect(await screen.findByText('Nenhuma empresa criada ainda')).toBeInTheDocument()
  })
})

describe('Negócio: apagar o valor (valueCents: null)', () => {
  it('esvaziar o campo Valor envia null', async () => {
    const user = userEvent.setup()
    const { find } = renderCrm({
      routes: { ...baseRoutes(), 'GET /deals': { items: [deal(1)], next: null }, 'GET /deals/:id': deal(1), 'PATCH /deals/:id': deal(1, { valueCents: undefined }) },
      path: '/crm/funil',
    })
    await user.click((await screen.findAllByRole('button', { name: /^Negócio Teste 1/ }))[0]!)
    await user.click(await screen.findByRole('button', { name: 'Editar' }))
    const value = await screen.findByLabelText(/Valor \(R\$\)/)
    await user.clear(value)
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(find('PATCH', '/deals/d1')).toHaveLength(1))
    expect(find('PATCH', '/deals/d1')[0]!.body).toMatchObject({ valueCents: null })
  })
})

describe('Importação: situação das linhas (ImportRowResult.status)', () => {
  const data = { name: 'Contato Teste', channel: 'site' as const, consent: { given: true, text: 'teste' } }
  it('duplicado com ok: true não entra; sem status (servidor antigo) deduz pela lista de erros e duplicateOf', () => {
    const rows = [
      { row: 2, ok: true, errors: [], status: 'valid' as const, data },
      { row: 3, ok: true, errors: [], status: 'duplicate' as const, duplicateOf: { contactId: 'ct1' }, data },
      { row: 4, ok: true, errors: [], duplicateOf: { row: 2 }, data },
      { row: 5, ok: false, errors: ['Nome é obrigatório.'] },
    ]
    expect(rows.map(rowStatus)).toEqual(['valid', 'duplicate', 'duplicate', 'invalid'])
    expect(rowsToCommit({ columns: [], rows, validCount: 1, invalidCount: 1, duplicateCount: 2 })).toHaveLength(1)
  })
})
