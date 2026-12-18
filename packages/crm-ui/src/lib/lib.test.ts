import { describe, expect, it } from 'vitest'
import { readCsvHeader, guessMapping } from './csv'
import { calendarDaysAgo, formatMoney, formatPhone, normalizePhone, parseMoneyToCents, whatsappLink } from './format'
import { can, canSeeValues } from './permissions'
import { accentVars, contrast, parseHex } from './theme'
import { emptyContactForm, toContactInput, validateContact } from './validation'

describe('validação do contato (igual à do servidor)', () => {
  it('exige nome, canal de origem e consentimento', () => {
    const e = validateContact(emptyContactForm())
    expect(e.name).toBeTruthy()
    expect(e.channel).toBeTruthy()
    expect(e.consent).toBeTruthy()
  })
  it('consentimento precisa do texto de como foi obtido', () => {
    const e = validateContact({ ...emptyContactForm(), name: 'Contato Teste', channel: 'site', consentGiven: false })
    expect(e.consent).toBeUndefined()
    expect(e.consentText).toBeTruthy()
  })
  it('valida telefone, e-mail e instagram como o servidor', () => {
    const base = { ...emptyContactForm(), name: 'Contato Teste', channel: 'site' as const, consentGiven: true, consentText: 'Teste' }
    expect(validateContact({ ...base, phone: '123' }).phone).toBeTruthy()
    expect(validateContact({ ...base, phone: '(11) 91234-5678' }).phone).toBeUndefined()
    expect(validateContact({ ...base, email: 'invalido@' }).email).toBeTruthy()
    expect(validateContact({ ...base, instagram: '@perfil teste' }).instagram).toBeTruthy()
    expect(validateContact({ ...base, instagram: '@Perfil.Teste_1' }).instagram).toBeUndefined()
    expect(validateContact({ ...base, name: 'x'.repeat(121) }).name).toBeTruthy()
    expect(Object.keys(validateContact(base))).toHaveLength(0)
  })
  it('normaliza como o servidor (55 no telefone, @ e minúsculas)', () => {
    const input = toContactInput({ ...emptyContactForm(), name: ' Contato Teste ', channel: 'whatsapp', phone: '(11) 91234-5678', email: 'A@B.TEST', instagram: '@Perfil', consentGiven: true, consentText: ' ok ' })
    expect(input).toMatchObject({ name: 'Contato Teste', phone: '5511912345678', email: 'a@b.test', instagram: 'perfil', consent: { given: true, text: 'ok' } })
  })
})

describe('formatação pt-BR', () => {
  it('moeda em centavos', () => {
    expect(formatMoney(123456).replace(/\s/g, ' ')).toBe('R$ 1.234,56')
    expect(formatMoney(undefined)).toBe('—')
    expect(parseMoneyToCents('1.234,56')).toBe(123456)
    expect(parseMoneyToCents('1500')).toBe(150000)
    expect(parseMoneyToCents('1.500')).toBe(150000)
    expect(parseMoneyToCents('')).toBeUndefined()
    expect(parseMoneyToCents('abc')).toBeNaN()
  })
  it('telefone e WhatsApp', () => {
    expect(formatPhone('5511912345678')).toBe('+55 (11) 91234-5678')
    expect(formatPhone('551132345678')).toBe('+55 (11) 3234-5678')
    expect(normalizePhone('11 91234 5678')).toBe('5511912345678')
    expect(whatsappLink('5511912345678', 'Olá, Teste!')).toBe('https://wa.me/5511912345678?text=Ol%C3%A1%2C%20Teste!')
    expect(whatsappLink('123', 'x')).toBeNull()
  })
  it('dias de calendário no fuso de São Paulo', () => {
    const now = new Date('2026-12-17T02:00:00Z') // 23h do dia 16 em SP
    expect(calendarDaysAgo('2026-12-16T13:00:00Z', now)).toBe(0)
    expect(calendarDaysAgo('2026-12-15T13:00:00Z', now)).toBe(1)
  })
})

describe('permissões na interface', () => {
  it('segue a matriz de papéis', () => {
    expect(can('admin', 'contact.delete')).toBe(true)
    expect(can('gestor', 'contact.delete')).toBe(false)
    expect(can('gestor', 'contact.export')).toBe(true)
    expect(can('atendente', 'contact.import')).toBe(false)
    expect(can('gestor', 'pipeline.manage')).toBe(false)
    expect(can('atendente', 'audit.view')).toBe(false)
    expect(can(null, 'members.view')).toBe(false)
    expect(can('atendente', 'members.view')).toBe(true) // aba Equipe só leitura
    expect(can('atendente', 'members.manage')).toBe(false)
    expect(can('gestor', 'members.manage')).toBe(false)
  })
  it('atendente não vê valores se a empresa esconder', () => {
    expect(canSeeValues('atendente', { hideValuesFromAtendente: true })).toBe(false)
    expect(canSeeValues('atendente', { hideValuesFromAtendente: false })).toBe(true)
    expect(canSeeValues('gestor', { hideValuesFromAtendente: true })).toBe(true)
  })
})

describe('CSV', () => {
  it('lê o cabeçalho (vírgula ou ponto e vírgula, com aspas) e sugere o mapeamento', () => {
    expect(readCsvHeader('\uFEFFNome;Telefone;"E-mail"\nA;B;C').columns).toEqual(['Nome', 'Telefone', 'E-mail'])
    const { columns, delimiter } = readCsvHeader('"Nome completo",Celular,Instagram,Cidade\r\nx,y,z,w')
    expect(delimiter).toBe(',')
    expect(guessMapping(columns)).toEqual({ name: 'Nome completo', phone: 'Celular', instagram: 'Instagram', city: 'Cidade' })
  })
})

describe('cor da empresa com contraste AA', () => {
  it('texto de destaque sempre com contraste ≥ 4.5 no claro e no escuro', () => {
    for (const hex of ['#2F6BFF', '#E8322F', '#B8892D', '#FFE000', '#111111']) {
      const light = accentVars(hex, false)
      const dark = accentVars(hex, true)
      expect(contrast(parseHex(light['--crm-accent-text'])!, [255, 255, 255])).toBeGreaterThanOrEqual(4.5)
      expect(contrast(parseHex(dark['--crm-accent-text'])!, [20, 21, 24])).toBeGreaterThanOrEqual(4.5)
      expect(contrast(parseHex(light['--crm-accent-fg'])!, parseHex(light['--crm-accent'])!)).toBeGreaterThanOrEqual(3)
    }
  })
})
