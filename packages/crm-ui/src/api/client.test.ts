import { describe, expect, it, vi } from 'vitest'
import { CrmApiError, createCrmClient } from './client'

function setup(responses: Array<Response | Error>, companyId: string | null = 'c1') {
  const fetchMock = vi.fn(async () => {
    const r = responses.shift()
    if (!r) throw new Error('sem resposta')
    if (r instanceof Error) throw r
    return r
  })
  const getToken = vi.fn(async (force?: boolean) => (force ? 'token-novo' : 'token-velho'))
  const onUnauthorized = vi.fn()
  const client = createCrmClient({ baseUrl: '/api/crm/', getToken, getCompanyId: () => companyId, onUnauthorized, fetch: fetchMock as unknown as typeof fetch })
  return { client, fetchMock, getToken, onUnauthorized }
}
const ok = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

describe('cliente da API do CRM', () => {
  it('envia token, empresa e monta a URL com filtros (inclusive vazio = "sem origem")', async () => {
    const { client, fetchMock } = setup([ok({ items: [], next: null })])
    await client.contacts.list({ q: 'teste', contentSourceId: '', after: undefined, limit: 50 })
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/crm/contacts?q=teste&contentSourceId=&limit=50')
    const headers = init.headers as Record<string, string>
    expect(headers.Authorization).toBe('Bearer token-velho')
    expect(headers['X-Company-Id']).toBe('c1')
  })

  it('não envia X-Company-Id em /session nem ao aceitar convite', async () => {
    const { client, fetchMock } = setup([ok({ edition: 'privado', user: {}, companies: [] }), ok({ companyId: 'c9', role: 'atendente' })])
    await client.session()
    await client.invites.accept('CODIGO-TESTE')
    for (const call of fetchMock.mock.calls as unknown as Array<[string, RequestInit]>) {
      expect((call[1].headers as Record<string, string>)['X-Company-Id']).toBeUndefined()
    }
    expect((fetchMock.mock.calls[1] as unknown as [string])[0]).toBe('/api/crm/invites/CODIGO-TESTE/accept')
  })

  it('renova o token uma vez após 401 e repete o pedido', async () => {
    const { client, fetchMock, getToken } = setup([ok({ error: 'expirado' }, 401), ok({ items: [] })])
    await expect(client.pipelines.list()).resolves.toEqual({ items: [] })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(getToken).toHaveBeenLastCalledWith(true)
    const headers = (fetchMock.mock.calls[1] as unknown as [string, RequestInit])[1].headers as Record<string, string>
    expect(headers.Authorization).toBe('Bearer token-novo')
  })

  it('401 persistente vira erro "unauthorized" e avisa a edição', async () => {
    const { client, onUnauthorized } = setup([ok({ error: 'x' }, 401), ok({ error: 'Token inválido ou expirado.' }, 401)])
    const err = await client.dashboard().catch((e) => e)
    expect(err).toBeInstanceOf(CrmApiError)
    expect(err.kind).toBe('unauthorized')
    expect(onUnauthorized).toHaveBeenCalled()
  })

  it('409 de duplicado traz o id do contato existente', async () => {
    const { client } = setup([ok({ error: 'Já existe um contato com este telefone.', duplicateOf: 'ct-existente' }, 409)])
    const err = (await client.contacts.create({ name: 'Contato Teste', channel: 'site', consent: { given: true, text: 'Teste' } }).catch((e) => e)) as CrmApiError
    expect(err.isDuplicate).toBe(true)
    expect(err.duplicateOf).toBe('ct-existente')
    expect(err.message).toBe('Já existe um contato com este telefone.')
  })

  it('400 com campos e 403 com mensagem do servidor', async () => {
    const { client } = setup([ok({ error: 'Nome é obrigatório.', fields: { name: 'Obrigatório' } }, 400), ok({ error: 'Só admin pode apagar.' }, 403)])
    const e1 = (await client.contacts.update('x', {}).catch((e) => e)) as CrmApiError
    expect(e1.kind).toBe('validation')
    expect(e1.fields).toEqual({ name: 'Obrigatório' })
    const e2 = (await client.contacts.remove('x').catch((e) => e)) as CrmApiError
    expect(e2.kind).toBe('forbidden')
    expect(e2.message).toBe('Só admin pode apagar.')
  })

  it('erro 500 não mostra detalhes internos; falha de rede vira mensagem clara', async () => {
    const { client } = setup([ok({ error: 'stack trace interno' }, 500), new TypeError('Failed to fetch')])
    const e1 = (await client.dashboard().catch((e) => e)) as CrmApiError
    expect(e1.message).not.toContain('stack')
    expect(e1.message).toMatch(/servidor teve um problema/)
    const e2 = (await client.dashboard().catch((e) => e)) as CrmApiError
    expect(e2.kind).toBe('network')
    expect(e2.message).toMatch(/Sem conexão/)
  })

  it('204 resolve sem corpo', async () => {
    const { client } = setup([new Response(null, { status: 204 })])
    await expect(client.deals.remove('d1')).resolves.toBeUndefined()
  })
})
