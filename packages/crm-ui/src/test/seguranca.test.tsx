import { render, renderHook, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { createCrmClient, CrmApiError } from '../api/client'
import { passwordProblems, passwordStrength } from '../lib/password'
import { isIdleExpired, markActivityNow, peekSignOutNotice, useIdleSignOut } from '../lib/session-security'
import { RESET_NEUTRAL_MESSAGE, SignInScreen } from '../screens/SignIn'
import { baseRoutes, json, renderCrm, session } from './utils'

/** Protocolos de segurança no navegador (v1.3). O servidor confere tudo de novo (crm-core/src/seguranca.test.ts). */

describe('política de senha', () => {
  it('mínimo de 12, recusa senhas comuns, sequências, repetições e o próprio e-mail', () => {
    expect(passwordProblems('curta1!')).toEqual(['Use pelo menos 12 caracteres.'])
    expect(passwordProblems('Senha@123456!')).toEqual(['Essa senha é muito comum. Escolha outra.'])
    expect(passwordProblems('123456789012')).toEqual(['Essa senha é muito comum. Escolha outra.'])
    expect(passwordProblems('abcabcabcabc')).toEqual(['Essa senha é muito comum. Escolha outra.'])
    expect(passwordProblems('qwertyuiopqw')).toEqual(['Essa senha é muito comum. Escolha outra.'])
    expect(passwordProblems('maria.teste-2026!x', 'maria.teste@exemplo.test')).toEqual(['Não use o seu e-mail na senha.'])
    expect(passwordProblems('cavalo bateria grampo certo')).toEqual([])
    expect(passwordProblems('x'.repeat(129))).toContain('Use no máximo 128 caracteres.')
  })

  it('força: senha com problema nunca passa de "Fraca"; frase longa é boa ou forte', () => {
    expect(passwordStrength('').label).toBe('Muito fraca')
    expect(passwordStrength('Senha@123456!').score).toBeLessThanOrEqual(1)
    expect(passwordStrength('cavalo bateria grampo certo').score).toBeGreaterThanOrEqual(3)
    expect(passwordStrength('Tr3s-Gatos.Azuis-no-Telhado').label).toBe('Forte')
  })
})

describe('tela de entrada: esqueci minha senha e cadastro', () => {
  const setup = (props: Partial<Parameters<typeof SignInScreen>[0]> = {}) => {
    const onSignIn = vi.fn(async () => {})
    render(<SignInScreen title="Entrar Teste" onSignIn={onSignIn} {...props} />)
    return { onSignIn, user: userEvent.setup() }
  }

  it('esqueci minha senha: resposta neutra mesmo quando a conta não existe; erro de rede aparece', async () => {
    const onResetPassword = vi.fn(async (email: string) => {
      if (email === 'nao.existe@exemplo.test') throw Object.assign(new Error('x'), { code: 'auth/user-not-found' })
      if (email === 'sem.rede@exemplo.test') throw Object.assign(new Error('x'), { code: 'auth/network-request-failed' })
    })
    const { user } = setup({ onResetPassword })
    await user.click(screen.getByRole('button', { name: 'Esqueci minha senha' }))
    expect(screen.getByRole('heading', { name: 'Criar nova senha' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Senha')).toBeNull()

    await user.type(screen.getByLabelText('E-mail'), 'nao.existe@exemplo.test')
    await user.click(screen.getByRole('button', { name: 'Enviar link' }))
    expect(await screen.findByText(RESET_NEUTRAL_MESSAGE)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()

    await user.clear(screen.getByLabelText('E-mail'))
    await user.type(screen.getByLabelText('E-mail'), 'existe@exemplo.test')
    await user.click(screen.getByRole('button', { name: 'Enviar de novo' }))
    await waitFor(() => expect(onResetPassword).toHaveBeenLastCalledWith('existe@exemplo.test'))
    expect(screen.getByText(RESET_NEUTRAL_MESSAGE)).toBeInTheDocument() // mesma mensagem: não dá para descobrir quem tem conta

    await user.clear(screen.getByLabelText('E-mail'))
    await user.type(screen.getByLabelText('E-mail'), 'sem.rede@exemplo.test')
    await user.click(screen.getByRole('button', { name: 'Enviar de novo' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão')

    await user.click(screen.getByRole('button', { name: 'Voltar para entrar' }))
    expect(screen.getByRole('heading', { name: 'Entrar Teste' })).toBeInTheDocument()
  })

  it('sem onResetPassword não há "Esqueci minha senha"', () => {
    setup()
    expect(screen.queryByRole('button', { name: 'Esqueci minha senha' })).toBeNull()
  })

  it('cadastro exige senha forte e confirmação igual; mostra a força', async () => {
    const onSignUp = vi.fn(async () => {})
    const { user } = setup({ onSignUp, initialMode: 'signup' })
    await user.type(screen.getByLabelText('E-mail'), 'pessoa.teste@exemplo.test')
    await user.type(screen.getByLabelText('Senha'), 'Senha@123456!')
    expect(screen.getByTestId('password-strength')).toHaveTextContent(/Força: (Muito fraca|Fraca)/)
    await user.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByText('Essa senha é muito comum. Escolha outra.')).toBeInTheDocument()
    expect(screen.getByText('Informe o seu nome.')).toBeInTheDocument() // "Seu nome" é obrigatório
    expect(onSignUp).not.toHaveBeenCalled()
    await user.type(screen.getByLabelText(/Seu nome/), 'ana@exemplo.test')
    await user.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByText(/Use só o seu nome/)).toBeInTheDocument()
    await user.clear(screen.getByLabelText(/Seu nome/))
    await user.type(screen.getByLabelText(/Seu nome/), '  Pessoa   Teste ')

    await user.clear(screen.getByLabelText('Senha'))
    await user.type(screen.getByLabelText('Senha'), 'Tr3s-Gatos.Azuis-no-Telhado')
    expect(screen.getByTestId('password-strength')).toHaveTextContent('Força: Forte')
    await user.type(screen.getByLabelText('Repita a senha'), 'outra-coisa-qualquer')
    await user.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByText('As senhas não são iguais.')).toBeInTheDocument()
    expect(onSignUp).not.toHaveBeenCalled()

    await user.clear(screen.getByLabelText('Repita a senha'))
    await user.type(screen.getByLabelText('Repita a senha'), 'Tr3s-Gatos.Azuis-no-Telhado')
    await user.click(screen.getByRole('button', { name: 'Criar conta' }))
    await waitFor(() => expect(onSignUp).toHaveBeenCalledWith('pessoa.teste@exemplo.test', 'Tr3s-Gatos.Azuis-no-Telhado', 'Pessoa Teste'))
  })

  it('aviso de saída (inatividade) aparece na entrada', () => {
    setup({ notice: 'Sua sessão foi encerrada por falta de uso. Entre de novo para continuar.' })
    expect(screen.getByRole('status')).toHaveTextContent('falta de uso')
  })
})

describe('cliente da API: login recente e App Check', () => {
  const reauthBody = { error: 'Por segurança, confirme a sua senha para continuar.', code: 'reauth_required' }

  it('403 reauth_required → pede a senha e repete UMA vez com token renovado', async () => {
    const forced: boolean[] = []
    let n = 0
    const fetchMock = vi.fn(async () => (n++ === 0 ? new Response(JSON.stringify(reauthBody), { status: 403 }) : new Response(null, { status: 204 })))
    const onReauthRequired = vi.fn(async () => true)
    const client = createCrmClient({
      baseUrl: '/api/crm',
      getToken: async (f) => (forced.push(Boolean(f)), 'tk'),
      onReauthRequired,
      getExtraHeaders: async () => ({ 'X-Firebase-AppCheck': 'app-check-teste' }),
      fetch: fetchMock as unknown as typeof fetch,
    })
    await client.contacts.remove('ct1')
    expect(onReauthRequired).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(forced).toEqual([false, true])
    const headers = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].headers as Record<string, string>
    expect(headers['X-Firebase-AppCheck']).toBe('app-check-teste')
  })

  it('desistiu de confirmar → erro com code reauth_required e a mensagem do servidor', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(reauthBody), { status: 403 }))
    const client = createCrmClient({ baseUrl: '/api/crm', getToken: async () => 'tk', onReauthRequired: async () => false, fetch: fetchMock as unknown as typeof fetch })
    const err = await client.contacts.export('ct1').catch((e: unknown) => e)
    expect(err).toBeInstanceOf(CrmApiError)
    expect((err as CrmApiError).code).toBe('reauth_required')
    expect((err as CrmApiError).message).toBe(reauthBody.error)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe('no CRM: e-mail não confirmado, confirmar senha, sair de todos os aparelhos, inatividade', () => {
  it('servidor responde email_not_verified → tela "Confirme o seu e-mail"; reenviar tem espera; "Já confirmei" libera', async () => {
    const user = userEvent.setup()
    let verified = false
    const send = vi.fn(async () => {})
    const refresh = vi.fn(async () => verified)
    renderCrm({
      routes: {
        ...baseRoutes(),
        'GET /session': () => (verified ? session([]) : json(403, { error: 'Confirme o seu e-mail para usar o CRM.', code: 'email_not_verified' })),
      },
      config: { emailVerification: { send, refresh } },
    })
    expect(await screen.findByRole('heading', { name: 'Confirme o seu e-mail' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation')).toBeNull() // CRM bloqueado
    await user.click(screen.getByRole('button', { name: 'Reenviar e-mail' }))
    expect(send).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('button', { name: /Reenviar em \d+ s/ })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Já confirmei' }))
    expect(await screen.findByText(/Ainda não aparece como confirmado/)).toBeInTheDocument()
    verified = true
    await user.click(screen.getByRole('button', { name: 'Já confirmei' }))
    expect(await screen.findByText('Você ainda não faz parte de nenhuma empresa')).toBeInTheDocument()
  })

  it('ação sensível sem login recente: abre "Confirme a sua senha", confirma e repete a ação', async () => {
    const user = userEvent.setup()
    let fresh = false
    const reauthenticate = vi.fn(async (pw: string) => {
      if (pw !== 'senha-de-teste-ok') throw Object.assign(new Error('x'), { code: 'auth/wrong-password' })
      fresh = true
    })
    const { find } = renderCrm({
      routes: {
        ...baseRoutes(),
        'GET /contacts/:id': { id: 'ct1', companyId: 'c1', name: 'Contato Teste 1', phone: '', email: '', instagram: '', channel: 'instagram', contentSourceId: '', tags: [], ownerId: null, consent: { given: true, text: 't', at: '2026-12-10T12:00:00.000Z', recordedBy: 'x' }, createdAt: '2026-12-10T12:00:00.000Z', updatedAt: '2026-12-10T12:00:00.000Z', createdBy: 'x' },
        'GET /contacts/:id/activities': { items: [] },
        'GET /deals': { items: [], next: null },
        'GET /tasks': { items: [] },
        'GET /contacts/:id/export': () => (fresh ? { contact: { id: 'ct1' }, activities: [], deals: [], tasks: [] } : json(403, { error: 'Por segurança, confirme a sua senha para continuar.', code: 'reauth_required' })),
      },
      path: '/crm/contatos/ct1',
      config: { reauthenticate },
    })
    await screen.findByRole('heading', { name: 'Contato Teste 1' })
    await user.click(screen.getByRole('button', { name: 'Mais ações' }))
    await user.click(await screen.findByRole('menuitem', { name: /Exportar/ }))
    const dialog = await screen.findByRole('dialog', { name: 'Confirme a sua senha' })
    await user.type(within(dialog).getByLabelText('Sua senha'), 'errada')
    await user.click(within(dialog).getByRole('button', { name: 'Confirmar' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos.')
    await user.clear(within(dialog).getByLabelText('Sua senha'))
    await user.type(within(dialog).getByLabelText('Sua senha'), 'senha-de-teste-ok')
    await user.click(within(dialog).getByRole('button', { name: 'Confirmar' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Confirme a sua senha' })).toBeNull())
    await waitFor(() => expect(find('GET', '/contacts/ct1/export')).toHaveLength(2))
  })

  it('"Sair de todos os aparelhos": confirma, chama POST /session/revoke e sai daqui também', async () => {
    const user = userEvent.setup()
    const { find, signOut } = renderCrm({ routes: { ...baseRoutes(), 'POST /session/revoke': json(204), 'GET /tasks': { items: [] }, 'GET /suggestions': { items: [] } } })
    await user.click((await screen.findAllByRole('button', { name: 'Conta e preferências' }))[0]!)
    await user.click(await screen.findByRole('menuitem', { name: 'Sair de todos os aparelhos' }))
    const dialog = await screen.findByRole('dialog', { name: 'Sair de todos os aparelhos?' })
    expect(find('POST', '/session/revoke')).toHaveLength(0)
    await user.click(within(dialog).getByRole('button', { name: 'Sair de todos' }))
    await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1))
    expect(find('POST', '/session/revoke')).toHaveLength(1)
    expect(peekSignOutNotice()).toMatch(/todos os aparelhos/)
  })

  it('inatividade: limite passou → sai e deixa o aviso; dentro do limite não sai; 0 desliga', () => {
    expect(isIdleExpired(null, Date.now(), 480)).toBe(false)
    expect(isIdleExpired(Date.now() - 481 * 60_000, Date.now(), 480)).toBe(true)
    expect(isIdleExpired(Date.now() - 479 * 60_000, Date.now(), 480)).toBe(false)
    expect(isIdleExpired(Date.now() - 10_000 * 60_000, Date.now(), 0)).toBe(false)

    const onIdle = vi.fn()
    markActivityNow(Date.now() - 2 * 60_000)
    renderHook(() => useIdleSignOut(5, onIdle))
    expect(onIdle).not.toHaveBeenCalled()

    markActivityNow(Date.now() - 9 * 60 * 60_000) // computador fechado desde ontem
    renderHook(() => useIdleSignOut(undefined, onIdle)) // padrão 8 h
    expect(onIdle).toHaveBeenCalledTimes(1)
    expect(peekSignOutNotice()).toMatch(/falta de uso/)
  })
})
