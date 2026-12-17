/**
 * Utilitários de teste: um "servidor" simulado (mock de fetch) que existe SÓ dentro dos testes.
 * Nenhum dado daqui chega à interface real. Nomes sempre claramente de teste.
 */
import type { CompanySummary, CompanySettings, Contact, Deal, Pipeline, Role, SessionResponse } from '@gl12/crm-contract'
import { QueryClient } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { vi } from 'vitest'
import { CrmApp } from '../CrmApp'
import { CrmProvider } from '../context/CrmContext'
import { type CrmEditionConfig } from '../context/crm-context'

export type MockReq = { method: string; path: string; query: URLSearchParams; body: unknown; headers: Record<string, string>; params: Record<string, string> }
export type MockRes = { status?: number; body?: unknown } | unknown
type Handler = (req: MockReq) => MockRes | Promise<MockRes>

export const json = (status: number, body?: unknown) => ({ __res: true, status, body })

export function mockServer(routes: Record<string, Handler | object>) {
  const calls: MockReq[] = []
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input), 'http://localhost')
    const method = (init?.method ?? 'GET').toUpperCase()
    const path = decodeURIComponent(url.pathname.replace(/^\/api\/crm/, ''))
    const headers = (init?.headers ?? {}) as Record<string, string>
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    for (const [key, handler] of Object.entries(routes)) {
      const [m, pattern] = key.split(' ') as [string, string]
      if (m !== method) continue
      const names: string[] = []
      const re = new RegExp(`^${pattern.replace(/:([a-zA-Z]+)/g, (_s, n) => { names.push(n); return '([^/]+)' })}$`)
      const match = re.exec(path)
      if (!match) continue
      const params = Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(match[i + 1]!)]))
      const req: MockReq = { method, path, query: url.searchParams, body, headers, params }
      calls.push(req)
      const out = typeof handler === 'function' ? await (handler as Handler)(req) : handler
      if (out && typeof out === 'object' && '__res' in out) {
        const r = out as unknown as { status: number; body?: unknown }
        return new Response(r.body === undefined ? null : JSON.stringify(r.body), { status: r.status, headers: { 'Content-Type': 'application/json' } })
      }
      return new Response(JSON.stringify(out), { status: method === 'POST' ? 201 : 200, headers: { 'Content-Type': 'application/json' } })
    }
    calls.push({ method, path, query: url.searchParams, body, headers, params: {} })
    return new Response(JSON.stringify({ error: `Rota não simulada: ${method} ${path}` }), { status: 404 })
  })
  return { fetchMock, calls, find: (method: string, path: string) => calls.filter((c) => c.method === method && c.path === path) }
}

export const TEST_USER = { uid: 'uid-teste-1', email: 'usuario.teste@exemplo.test', displayName: 'Usuário Teste' }

export const company = (id: string, role: Role, name = `Empresa Teste ${id}`): CompanySummary => ({ id, name, role, branding: { displayName: name, primaryColor: '#2F6BFF' } })

export const session = (companies: CompanySummary[], extra: Partial<SessionResponse> = {}): SessionResponse => ({
  edition: 'privado',
  user: { uid: TEST_USER.uid, email: TEST_USER.email, displayName: TEST_USER.displayName },
  companies,
  ...extra,
})

export const settings = (over: Partial<CompanySettings> = {}): CompanySettings => ({
  tags: ['teste-a', 'teste-b'],
  lostReasons: ['Motivo Teste 1'],
  hideValuesFromAtendente: false,
  defaultStaleDays: 3,
  branding: { displayName: 'Empresa Teste', primaryColor: '#2F6BFF' },
  ...over,
})

const ts = '2026-12-10T12:00:00.000Z'
export const server = { companyId: 'c1', createdAt: ts, updatedAt: ts, createdBy: TEST_USER.uid }

export const contact = (n: number, over: Partial<Contact> = {}): Contact => ({
  id: `ct${n}`,
  ...server,
  name: `Contato Teste ${n}`,
  phone: '5511900000000',
  email: `contato${n}@exemplo.test`,
  instagram: '',
  channel: 'instagram',
  contentSourceId: '',
  tags: [],
  ownerId: TEST_USER.uid,
  consent: { given: true, text: 'Teste', at: ts, recordedBy: TEST_USER.uid },
  ...over,
})

export const pipeline: Pipeline = {
  id: 'p1',
  ...server,
  name: 'Funil Teste',
  isDefault: true,
  stages: [
    { id: 's1', name: 'Etapa Teste A', kind: 'open' },
    { id: 's2', name: 'Etapa Teste B', kind: 'open' },
    { id: 'won', name: 'Ganho Teste', kind: 'won' },
    { id: 'lost', name: 'Perdido Teste', kind: 'lost' },
  ],
}

export const deal = (n: number, over: Partial<Deal> = {}): Deal => ({
  id: `d${n}`,
  ...server,
  contactId: `ct${n}`,
  pipelineId: 'p1',
  stageId: 's1',
  status: 'open',
  title: `Negócio Teste ${n}`,
  valueCents: 150000,
  currency: 'BRL',
  ownerId: TEST_USER.uid,
  stageEnteredAt: ts,
  contactName: `Contato Teste ${n}`,
  ...over,
})

/** Rotas básicas que quase toda tela usa. */
export function baseRoutes(role: Role = 'admin', companies?: CompanySummary[]) {
  return {
    'GET /session': session(companies ?? [company('c1', role)]),
    'GET /settings': settings(),
    'GET /members': { items: [{ uid: TEST_USER.uid, email: TEST_USER.email, displayName: TEST_USER.displayName, role }] },
    'GET /content-sources': { items: [] },
    'GET /pipelines': { items: [pipeline] },
  }
}

export function renderCrm(opts: { routes: Record<string, Handler | object>; path?: string; edition?: 'privado' | 'universal'; config?: Partial<CrmEditionConfig> }) {
  const srv = mockServer(opts.routes)
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity }, mutations: { retry: false } } })
  const signOut = vi.fn()
  const config: CrmEditionConfig = {
    edition: opts.edition ?? 'privado',
    basePath: '/crm',
    apiBaseUrl: '/api/crm',
    getToken: async () => 'token-de-teste',
    user: TEST_USER,
    signOut,
    productName: 'CRM Teste',
    inviteUrl: (code) => `http://localhost/crm/convite/${code}`,
    brandingEditable: opts.edition === 'universal',
    fetch: srv.fetchMock as unknown as typeof fetch,
    queryClient,
    ...opts.config,
  }
  const utils = render(
    <MemoryRouter initialEntries={[opts.path ?? '/crm']}>
      <Routes>
        <Route
          path="/crm/*"
          element={
            <CrmProvider config={config}>
              <CrmApp />
            </CrmProvider>
          }
        />
      </Routes>
    </MemoryRouter>,
  )
  return { ...utils, ...srv, queryClient, signOut }
}

