// Funis da edição PRIVADA escritos pelos agentes especialistas em docs/crm-funis/<empresa>.md e APROVADOS pelo
// dono em 17/12/2026 exatamente como estão (o seed grava com `suggested: false`). Fonte de verdade = o bloco json
// no fim de cada .md; o teste funis-privados.test.ts confere que este arquivo é idêntico a eles e que passam no
// validador de funil. Para mudar um funil padrão: edite o .md (com aprovação do dono) e copie o json para cá.
import type { StageKind } from '@gl12/crm-contract'

export type FunnelStageProposal = { name: string; kind: StageKind; staleDays?: number; messageTemplate?: string }
export type FunnelProposal = { pipelineName: string; stages: FunnelStageProposal[]; lostReasons: string[] }

export const PRIVATE_FUNNEL_PROPOSALS: Readonly<Record<string, FunnelProposal>> = Object.freeze({
  "gl12-studios": {
    "pipelineName": "Funil principal",
    "stages": [
      {
        "name": "Novo contato",
        "kind": "open",
        "staleDays": 1,
        "messageTemplate": "Oi, {nome}! Aqui é da {empresa}. Vi que você chamou a gente e quero entender melhor. Me conta o que você está precisando?"
      },
      {
        "name": "Em conversa",
        "kind": "open",
        "staleDays": 3,
        "messageTemplate": "Oi, {nome}! Voltando no que a gente conversou. Posso te mandar umas perguntas rápidas pra eu entender melhor o que você precisa?"
      },
      {
        "name": "Briefing",
        "kind": "open",
        "staleDays": 4,
        "messageTemplate": "Oi, {nome}! Pra montar sua proposta, ainda me faltam algumas daquelas informações que a gente combinou. Quer que eu te mande as perguntas de novo?"
      },
      {
        "name": "Proposta enviada",
        "kind": "open",
        "staleDays": 3,
        "messageTemplate": "Oi, {nome}! Conseguiu ver a proposta que te mandei? Se alguma parte ficou confusa, me fala que eu explico."
      },
      {
        "name": "Negociação",
        "kind": "open",
        "staleDays": 3,
        "messageTemplate": "Oi, {nome}! Ainda estou com a sua proposta aberta aqui. O que ficou faltando pra você decidir?"
      },
      {
        "name": "Aguardando início",
        "kind": "open",
        "staleDays": 2,
        "messageTemplate": "Oi, {nome}! Pra gente começar o seu projeto, só falta acertar os últimos detalhes. Ficou alguma coisa pendente do seu lado?"
      },
      {
        "name": "Fechado",
        "kind": "won"
      },
      {
        "name": "Perdido",
        "kind": "lost"
      }
    ],
    "lostReasons": [
      "Preço acima do que o cliente podia pagar",
      "Fechou com outro fornecedor ou freelancer",
      "Parou de responder",
      "Adiou o projeto",
      "Vai fazer por conta própria",
      "Pedido fora do que a GL12 Studios faz",
      "Só estava pesquisando preço"
    ]
  },
  "gl12-consulting": {
    "pipelineName": "Funil principal",
    "stages": [
      {
        "name": "Novo contato",
        "kind": "open",
        "staleDays": 2,
        "messageTemplate": "Oi, {nome}, tudo bem? Aqui é da {empresa}. Recebi seu contato e queria entender o que mais está pegando hoje: vendas, financeiro ou estoque?"
      },
      {
        "name": "Diagnóstico agendado",
        "kind": "open",
        "staleDays": 7,
        "messageTemplate": "Oi, {nome}. Queria confirmar o nosso diagnóstico. O dia e o horário que combinamos continuam bons para você ou prefere remarcar?"
      },
      {
        "name": "Diagnóstico feito",
        "kind": "open",
        "staleDays": 3
      },
      {
        "name": "Proposta enviada",
        "kind": "open",
        "staleDays": 5,
        "messageTemplate": "Oi, {nome}, tudo bem? Conseguiu olhar a proposta que te mandei? Se for mais fácil, a gente passa por ela juntos numa ligação."
      },
      {
        "name": "Negociação",
        "kind": "open",
        "staleDays": 5,
        "messageTemplate": "Oi, {nome}. Queria saber como ficou do seu lado a conversa sobre a proposta. Falta alguma informação minha para você decidir?"
      },
      {
        "name": "Contrato enviado",
        "kind": "open",
        "staleDays": 3,
        "messageTemplate": "Oi, {nome}. Vi que o contrato ainda está pendente de assinatura. Ficou alguma cláusula que você queira conversar antes?"
      },
      {
        "name": "Fechado",
        "kind": "won"
      },
      {
        "name": "Perdido",
        "kind": "lost"
      }
    ],
    "lostReasons": [
      "Sem retorno depois dos lembretes",
      "Sem orçamento no momento",
      "Decidiu adiar, não é prioridade agora",
      "Escolheu outra consultoria ou um sistema pronto",
      "Vai resolver por conta própria (planilha ou equipe interna)",
      "Não compareceu ao diagnóstico e não remarcou",
      "Fora do escopo da Consulting (ex.: site ou redes sociais)"
    ]
  },
  "surgilar": {
    "pipelineName": "Funil principal",
    "stages": [
      {
        "name": "Novo contato",
        "kind": "open",
        "staleDays": 1,
        "messageTemplate": "Oi {nome}, aqui é da {empresa}. Desculpa a demora pra responder. Qual peça você está procurando?"
      },
      {
        "name": "Em atendimento",
        "kind": "open",
        "staleDays": 2,
        "messageTemplate": "Oi {nome}, voltando aqui na nossa conversa. Pra eu montar seu orçamento certinho ainda preciso de algumas informações. Consegue me mandar quando tiver um tempinho?"
      },
      {
        "name": "Orçamento enviado",
        "kind": "open",
        "staleDays": 3,
        "messageTemplate": "Oi {nome}, conseguiu olhar o orçamento que te mandei? Se quiser mudar alguma coisa, me fala que eu vejo pra você."
      },
      {
        "name": "Fechando o pedido",
        "kind": "open",
        "staleDays": 2,
        "messageTemplate": "Oi {nome}, só falta a gente finalizar seu pedido. Ficou alguma dúvida?"
      },
      {
        "name": "Pedido confirmado",
        "kind": "open",
        "staleDays": 7,
        "messageTemplate": "Oi {nome}, passando pra dizer que não esqueci do seu pedido. Assim que eu tiver a data de entrega certinha, te chamo aqui."
      },
      {
        "name": "Entregue",
        "kind": "won"
      },
      {
        "name": "Perdido",
        "kind": "lost"
      }
    ],
    "lostReasons": [
      "Achou o valor alto",
      "Comprou em outro lugar",
      "Parou de responder",
      "Frete ou entrega não atendeu (região, valor ou prazo)",
      "Não tínhamos a peça, medida ou cor que queria",
      "Desistiu ou adiou a compra",
      "Cancelou depois do pagamento"
    ]
  }
})
