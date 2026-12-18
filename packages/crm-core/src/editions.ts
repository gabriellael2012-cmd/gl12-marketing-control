// Configuração por edição: empresas fixas e marca da edição privada, modelos de funil da universal,
// e valores padrão das configurações. Nada aqui é dado de negócio: etapas são SUGESTÕES editáveis.
import type { Branding, CompanyCreateInput, CompanySettings, StageKind } from '@gl12/crm-contract'
import { PRIVATE_FUNNEL_PROPOSALS } from './funis-privados.js'

export type FixedCompany = { name: string; branding: Branding }

/** Edição privada: empresas e marca FIXAS no código (somente leitura pela API). */
export const PRIVATE_COMPANIES: Readonly<Record<string, FixedCompany>> = Object.freeze({
  'gl12-studios': { name: 'GL12 Studios', branding: { displayName: 'GL12 Studios', primaryColor: '#2F6BFF' } },
  'gl12-consulting': { name: 'GL12 Consulting', branding: { displayName: 'GL12 Consulting', primaryColor: '#E8322F' } },
  surgilar: { name: 'SurgiLar', branding: { displayName: 'SurgiLar', primaryColor: '#B8892D' } },
})

/** Cor neutra usada na universal quando a empresa ainda não escolheu a sua. */
export const NEUTRAL_COLOR = '#2563EB'

export const DEFAULT_STALE_DAYS = 3

export function defaultSettings(branding: Branding): CompanySettings {
  return { tags: [], lostReasons: [], hideValuesFromAtendente: false, defaultStaleDays: DEFAULT_STALE_DAYS, branding }
}

type StageSeed = { name: string; kind: StageKind; staleDays?: number; messageTemplate?: string }
const won = (name: string): StageSeed => ({ name, kind: 'won' })
const lost = (name: string): StageSeed => ({ name, kind: 'lost' })
const open = (name: string, messageTemplate?: string): StageSeed => ({ name, kind: 'open', ...(messageTemplate ? { messageTemplate } : {}) })

// Modelo de texto genérico para a etapa de proposta/orçamento. É só um rascunho editável; nunca é enviado
// pelo sistema (quem envia é a pessoa, copiando ou abrindo o WhatsApp).
const FOLLOW_UP = 'Olá, {nome}! Tudo bem? Passando para saber se você conseguiu ver o que enviamos. Fico à disposição para qualquer dúvida. {responsavel} — {empresa}'

// Motivos de perda padrão de cada modelo: categorias genéricas de processo (não são dado comercial de ninguém).
// "Outro" não entra na lista porque a janela de perda sempre oferece "Outro motivo…" com texto livre.
const LOST_SALES = ['Achou o preço alto', 'Fechou com outro fornecedor', 'Sem orçamento no momento', 'Parou de responder', 'O prazo não atendeu', 'Decidiu deixar para depois']
const LOST_SERVICES = ['Achou o preço alto', 'Fechou com outro profissional ou empresa', 'Sem orçamento no momento', 'Parou de responder', 'O prazo não atendeu', 'Decidiu deixar para depois']
const LOST_ORDERS = ['Achou o preço alto', 'Frete ou prazo de entrega não atendeu', 'Comprou em outro lugar', 'Parou de responder', 'Produto, tamanho ou cor indisponível', 'Desistiu da compra']

/**
 * Edição universal: modelos de funil (nomes genéricos, editáveis depois pelo admin da empresa) e os motivos de
 * perda com que a empresa nova começa (o admin edita, remove ou acrescenta em Configurações → Motivos de perda).
 * O modelo "vazio" começa sem motivos: ao perder um negócio, a pessoa escreve o motivo.
 */
export const PIPELINE_TEMPLATES: Record<CompanyCreateInput['pipelineTemplate'], { name: string; stages: StageSeed[]; lostReasons: readonly string[] }> = {
  vendas: { name: 'Vendas', stages: [open('Novo contato'), open('Em conversa'), open('Proposta enviada', FOLLOW_UP), open('Negociação'), won('Ganho'), lost('Perdido')], lostReasons: LOST_SALES },
  servicos: { name: 'Serviços', stages: [open('Novo contato'), open('Entendimento da necessidade'), open('Orçamento enviado', FOLLOW_UP), open('Aprovação'), won('Fechado'), lost('Perdido')], lostReasons: LOST_SERVICES },
  pedidos: { name: 'Pedidos', stages: [open('Pedido recebido'), open('Em separação'), open('Conferência'), open('Saiu para entrega'), won('Entregue'), lost('Cancelado')], lostReasons: LOST_ORDERS },
  vazio: { name: 'Funil', stages: [open('Em andamento'), won('Ganho'), lost('Perdido')], lostReasons: [] },
}

/**
 * Edição privada: funil inicial e motivos de perda de cada empresa, de docs/crm-funis/ (ver funis-privados.ts).
 * Aprovados pelo dono em 17/12/2026: o seed grava com `suggested: false`; continuam editáveis em Configurações.
 * O seed nunca sobrescreve um funil que já exista.
 */
export const PRIVATE_PIPELINE_SUGGESTIONS: Record<string, { name: string; stages: StageSeed[] }> = Object.fromEntries(
  Object.entries(PRIVATE_FUNNEL_PROPOSALS).map(([id, f]) => [id, { name: f.pipelineName, stages: f.stages.map((st) => ({ ...st })) }]),
)
export const PRIVATE_LOST_REASONS: Record<string, string[]> = Object.fromEntries(
  Object.entries(PRIVATE_FUNNEL_PROPOSALS).map(([id, f]) => [id, [...f.lostReasons]]),
)
