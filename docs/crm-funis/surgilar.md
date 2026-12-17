# Funil de vendas proposto — SurgiLar

> **Aprovado pelo dono em 17/12/2026**, exatamente como está abaixo (etapas, prazos, mensagens e motivos de perda). Aplicado como funil padrão do CRM Privado: `packages/crm-core/src/funis-privados.ts` + seed (`suggested: false`). O teste `funis-privados.test.ts` confere que o bloco json deste arquivo e o código são iguais. Depois disso, o dono pode editar o funil no app (Configurações); o seed não sobrescreve.

Status anterior à aprovação (histórico): **SUGESTÃO (17/12/2026), aguardando aprovação do dono.** Escrito pelo agente consultor de vendas/CRM da SurgiLar. Substitui, se aprovado, o funil provisório do seed (`packages/crm-core/src/editions.ts`: Novo contato → Atendimento → Orçamento enviado → Negociação → Venda / Perdido).

Base usada (só fatos já registrados no repositório):

- Móveis de alto padrão feitos à mão; a loja do site tem conjuntos, kits, espreguiçadeiras, puffs, balanços, chaises, mesas, cadeiras, champanheiras, poltronas e banquetas (`PRODUCTS_AND_COMMERCIAL_INFORMATION.md`, leitura de 07/11).
- Materiais citados no site: corda náutica, fibra sintética, Corano Cipatex Premium, alumínio com solda TIG, madeira Cumaru. O Puff Comfy tem várias cores, todas com o mesmo preço.
- Os conteúdos terminam com "Chame no direct" no @surgilar, então boa parte dos contatos começa no Instagram. O número de WhatsApp da loja ainda está pendente.
- Frete, prazo de entrega, prazo de produção, formas de pagamento e personalização: **a confirmar**.

## Como a SurgiLar vende, na prática

Quem pede preço de um conjunto de área externa quase nunca compra na primeira conversa. A pessoa pergunta pelo direct, quer ver cor e material, mede o espaço, manda foto da varanda, pergunta o frete para o CEP dela e muitas vezes decide junto com outra pessoa da casa. Depois de pagar ainda vem a parte que mais gera reclamação em móvel: produção ou separação e entrega.

O funil abaixo segue esse caminho. Ele também serve para o puff, que é uma compra mais simples: nesse caso o negócio passa rápido pelas primeiras etapas ou já entra direto em "Pedido confirmado" (por exemplo, quando a venda veio pronta pelo site).

## 1. Etapas

| # | Etapa | Tipo | `staleDays` | Por que esse prazo |
|---|---|---|---|---|
| 1 | Novo contato | open | 1 | Quem pergunta preço no direct costuma perguntar em mais de uma loja; um dia sem resposta já esfria. |
| 2 | Em atendimento | open | 2 | Faltam medidas, cor ou CEP do cliente; dois dias sem notícia é a hora de puxar a conversa de volta. |
| 3 | Orçamento enviado | open | 3 | Móvel caro é decidido em família; o sistema já avisa em 2 dias se não houve nenhum retorno registrado, e os 3 dias valem quando já houve conversa. |
| 4 | Fechando o pedido | open | 2 | O cliente já disse que quer; se o pagamento não vem em dois dias, é sinal de dúvida que precisa ser tratada. |
| 5 | Pedido confirmado | open | 7 (a confirmar) | Uma checagem por semana do andamento da produção/separação até a entrega; ajustar ao prazo real de produção. |
| 6 | Entregue | won | — | Etapa final, não gera lembrete. |
| 7 | Perdido | lost | — | Etapa final, exige motivo de perda. |

### Critério de entrada de cada etapa

1. **Novo contato.** O negócio entra aqui quando alguém manda mensagem (direct, WhatsApp, comentário com pedido de informação ou formulário do site) e ainda não recebeu resposta de ninguém da loja.
2. **Em atendimento.** Entra quando a loja respondeu e a conversa está em andamento: o cliente disse qual peça quer e a loja está juntando o que falta para orçar (modelo, medidas do espaço, cor/tecido/corda, quantidade, cidade ou CEP para o frete).
3. **Orçamento enviado.** Entra quando o cliente recebeu o valor por escrito (peça, cor, quantidade e frete, se já houver). Se o orçamento for refeito, o negócio continua aqui.
4. **Fechando o pedido.** Entra quando o cliente disse que vai comprar e falta só concluir: pagamento, endereço de entrega ou confirmação final de cor/medida.
5. **Pedido confirmado.** Entra quando o pagamento (ou o sinal, se a loja trabalhar com sinal, a confirmar) foi recebido. Daqui em diante o negócio acompanha produção ou separação e o agendamento da entrega. Vendas que chegam já pagas pelo site podem ser criadas direto nesta etapa.
6. **Entregue (won).** Entra quando o cliente recebeu o móvel.
7. **Perdido (lost).** Entra quando o cliente desistiu, sumiu de vez ou o pedido foi cancelado, em qualquer ponto do funil. O motivo é obrigatório.

### Observações sobre o funcionamento do sistema

- **"Orçamento" só no nome da etapa 3.** O CRM reconhece como etapa de proposta qualquer etapa cujo nome contenha "proposta" ou "orçamento" e aplica a regra de "orçamento sem retorno" em 2 dias. Por isso a etapa 2 se chama "Em atendimento" e não "Montando orçamento".
- **Por que a venda conta só na entrega.** Em móvel feito à mão, o risco de esquecer o cliente está depois do pagamento: produção que atrasa, entrega que não foi agendada. Com "Entregue" como etapa ganha, o pedido pago continua aparecendo no funil e recebendo lembrete até chegar na casa do cliente. O efeito colateral é que o painel só mostra a venda como ganha depois da entrega. Se o dono preferir contar a venda no pagamento, basta trocar o tipo de "Pedido confirmado" para `won` e retirar "Entregue" (ver dúvidas abaixo).
- Os prazos são sugestões editáveis em Configurações. Nenhuma mensagem é enviada pelo sistema: o modelo vira um rascunho que a pessoa revisa, copia ou abre no WhatsApp e envia ela mesma.

## 2. Mensagens de lembrete (rascunhos para WhatsApp)

Escritas como o dono da loja escreveria, seguindo a skill humanizer com as notas de pt-BR: frase curta, nome da pessoa no começo, no máximo uma pergunta, sem preço, desconto, prazo ou promessa. `{nome}` vira o primeiro nome do contato e `{empresa}` vira "SurgiLar". Não usei `{responsavel}` porque, se o usuário estiver sem nome cadastrado, a frase fica quebrada ("aqui é da SurgiLar" sem o nome).

**Novo contato**
> Oi {nome}, aqui é da {empresa}. Desculpa a demora pra responder. Qual peça você está procurando?

**Em atendimento**
> Oi {nome}, voltando aqui na nossa conversa. Pra eu montar seu orçamento certinho ainda preciso de algumas informações. Consegue me mandar quando tiver um tempinho?

**Orçamento enviado**
> Oi {nome}, conseguiu olhar o orçamento que te mandei? Se quiser mudar alguma coisa, me fala que eu vejo pra você.

**Fechando o pedido**
> Oi {nome}, só falta a gente finalizar seu pedido. Ficou alguma dúvida?

**Pedido confirmado**
> Oi {nome}, passando pra dizer que não esqueci do seu pedido. Assim que eu tiver a data de entrega certinha, te chamo aqui.

Esta última só deve ser enviada depois de conferir o andamento do pedido. Ela não promete data nenhuma de propósito.

## 3. Motivos de perda sugeridos

1. Achou o valor alto
2. Comprou em outro lugar
3. Parou de responder
4. Frete ou entrega não atendeu (região, valor ou prazo)
5. Não tínhamos a peça, medida ou cor que queria
6. Desistiu ou adiou a compra
7. Cancelou depois do pagamento

## 4. Dúvidas que só o dono pode confirmar

- **Quando a venda conta como ganha:** no pagamento ou na entrega? A proposta usa a entrega.
- **Sinal ou pagamento integral:** o que leva o pedido para "Pedido confirmado"? (a confirmar)
- **Prazo de produção e pronta-entrega:** quais peças são feitas sob encomenda e quanto tempo levam? Define o `staleDays` da etapa 5 (hoje 7, provisório).
- **Entrega:** a loja entrega com equipe própria, por transportadora ou os dois? Para quais regiões? Tem montagem? (a confirmar)
- **Personalização:** dá para escolher medida, cor de corda ou tecido fora do catálogo? Muda o que se pergunta em "Em atendimento".
- **Vendas do site:** pedidos feitos direto na loja online devem entrar no CRM? Se sim, entram em "Pedido confirmado".
- **Quem atende:** só o dono ou mais alguém? Define se vale usar `{responsavel}` nas mensagens.
- **Canais:** número de WhatsApp da loja (pendente) e se o atendimento pelo direct continua no Instagram ou migra para o WhatsApp.

## 5. JSON para o seed

```json
{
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
```
