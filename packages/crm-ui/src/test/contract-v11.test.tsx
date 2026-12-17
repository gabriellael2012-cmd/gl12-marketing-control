import type { Dashboard, Task } from '@gl12/crm-contract'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { inviteCodeFrom } from '../lib/invite'
import { baseRoutes, company, contact, deal, pipeline, renderCrm, session, TEST_USER } from './utils'

/** Comportamentos do contrato v1.1 e do usuário sem empresa. */

describe('Usuário sem empresa', () => {
  it('extrai o código do convite de um link ou do código puro', () => {
    expect(inviteCodeFrom('  CONVITE-TESTE-1 ')).toBe('CONVITE-TESTE-1')
    expect(inviteCodeFrom('https://exemplo.test/crm/convite/CONVITE-TESTE-2?x=1')).toBe('CONVITE-TESTE-2')
    expect(inviteCodeFrom('http://localhost:5174/convite/ABC%20D')).toBe('ABC D')
    expect(inviteCodeFrom('')).toBe('')
    // "%" solto: decodeURIComponent lançaria URIError; aqui vira null (a tela mostra "Código de convite inválido")
    expect(inviteCodeFrom('http://localhost/crm/convite/ABC%')).toBeNull()
    expect(inviteCodeFrom('100%')).toBeNull()
    expect(inviteCodeFrom('%E0%A4%A')).toBeNull()
  })

  it('código com "%" solto: mostra "Código de convite inválido" e não chama a API', async () => {
    const user = userEvent.setup()
    const { calls } = renderCrm({ routes: { ...baseRoutes('admin', []), 'GET /session': session([]) }, path: '/crm' })
    expect(await screen.findByText('Você ainda não faz parte de nenhuma empresa')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Código ou link do convite'), 'http://localhost/crm/convite/ABC%')
    await user.click(screen.getByRole('button', { name: 'Usar convite' }))
    expect(await screen.findByText('Código de convite inválido.')).toBeInTheDocument()
    expect(calls.filter((c) => c.path.startsWith('/invites'))).toHaveLength(0)
  })

  it('explica a situação e leva o código colado para a tela de aceitar convite', async () => {
    const user = userEvent.setup()
    const preview = { companyId: 'c9', companyName: 'Empresa Teste Convite', branding: { displayName: 'Empresa Teste Convite', primaryColor: '#0F766E' }, role: 'gestor', expiresAt: '2026-12-24T12:00:00.000Z', emailHint: 'u•••@exemplo.test', status: 'pending' }
    const { find } = renderCrm({ routes: { ...baseRoutes('admin', []), 'GET /session': session([]), 'GET /invites/:code': preview }, path: '/crm' })
    expect(await screen.findByText('Você ainda não faz parte de nenhuma empresa')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Usar convite' }))
    expect(await screen.findByText('Cole o código ou o link do convite.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Código ou link do convite'), 'http://localhost/crm/convite/CONVITE-TESTE-9')
    await user.click(screen.getByRole('button', { name: 'Usar convite' }))
    expect(await screen.findByText('Empresa Teste Convite convidou você')).toBeInTheDocument()
    expect(find('GET', '/invites/CONVITE-TESTE-9')).toHaveLength(1)
    expect(find('POST', '/invites/CONVITE-TESTE-9/accept')).toHaveLength(0)
  })
})

describe('Funil sugerido (Pipeline.suggested)', () => {
  const routes = (role: 'admin' | 'atendente') => ({
    ...baseRoutes(role),
    'GET /pipelines': { items: [{ ...pipeline, suggested: true }] },
    'GET /deals': { items: [deal(1)], next: null },
  })

  it('admin vê o selo com link para editar as etapas', async () => {
    renderCrm({ routes: routes('admin'), path: '/crm/funil' })
    const link = await screen.findByRole('link', { name: /Sugestão — edite as etapas/ })
    expect(link).toHaveAttribute('href', '/crm/configuracoes/funil')
  })

  it('atendente vê só o aviso, sem link de edição', async () => {
    renderCrm({ routes: routes('atendente'), path: '/crm/funil' })
    expect(await screen.findByText('Funil sugerido')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /edite as etapas/ })).not.toBeInTheDocument()
  })
})

describe('Painel com valores ocultos (Dashboard.valuesHidden)', () => {
  it('não mostra somas em R$ e avisa que os valores estão ocultos', async () => {
    const dash: Dashboard = {
      contacts: { total: 3, last7d: 1, last30d: 3 },
      dealsByStage: [{ pipelineId: pipeline.id, stageId: pipeline.stages[0]!.id, stageName: pipeline.stages[0]!.name, kind: 'open', count: 2, valueCents: 0 }],
      staleDeals: 0,
      tasks: { overdue: 0, today: 0 },
      bySource: [{ contentSourceId: '', name: '', contacts: 3, wonDeals: 1, wonValueCents: 0 }],
      byChannel: [{ channel: 'site', contacts: 3 }],
      generatedAt: '2026-12-16T17:30:00.000Z',
      valuesHidden: true,
    }
    renderCrm({ routes: { ...baseRoutes('admin'), 'GET /dashboard': dash }, path: '/crm/painel' })
    expect(await screen.findByText(/valores ocultos para o seu papel/)).toBeInTheDocument()
    expect(screen.queryByText(/R\$/)).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Valor ganho' })).not.toBeInTheDocument()
  })
})

describe('Painel do atendente', () => {
  it('atendente vê o painel, com o aviso de que os números são os dele e os sem dono', async () => {
    const dash: Dashboard = {
      contacts: { total: 1, last7d: 1, last30d: 1 },
      dealsByStage: [],
      staleDeals: 0,
      tasks: { overdue: 0, today: 1 },
      bySource: [],
      byChannel: [{ channel: 'whatsapp', contacts: 1 }],
      generatedAt: '2026-12-16T17:30:00.000Z',
    }
    renderCrm({ routes: { ...baseRoutes('atendente'), 'GET /dashboard': dash }, path: '/crm/painel' })
    expect(await screen.findByText(/Seus números: o que está com você e o que está sem dono/)).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /Painel/ }).length).toBeGreaterThan(0)
  })
})

describe('Tarefas do contato (GET /tasks?contactId=)', () => {
  it('pede ao servidor só as tarefas daquele contato', async () => {
    const c = contact(5)
    const task: Task = {
      id: 't1',
      companyId: 'c1',
      createdAt: '2026-12-10T12:00:00.000Z',
      updatedAt: '2026-12-10T12:00:00.000Z',
      createdBy: TEST_USER.uid,
      title: 'Tarefa Teste do contato',
      dueAt: '2026-12-20T12:00:00.000Z',
      status: 'open',
      ownerId: TEST_USER.uid,
      contactId: c.id,
    }
    const { find } = renderCrm({
      routes: {
        ...baseRoutes('admin', [company('c1', 'admin')]),
        'GET /contacts/:id': c,
        'GET /contacts/:id/activities': { items: [] },
        'GET /deals': { items: [], next: null },
        'GET /tasks': { items: [task] },
      },
      path: `/crm/contatos/${c.id}`,
    })
    expect(await screen.findByText('Tarefa Teste do contato')).toBeInTheDocument()
    await waitFor(() => expect(find('GET', '/tasks').some((r) => r.query.get('contactId') === c.id)).toBe(true))
  })
})
