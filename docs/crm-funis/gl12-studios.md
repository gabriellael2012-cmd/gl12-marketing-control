# Funil de vendas — GL12 Studios (proposta)

> **Aprovado pelo dono em 17/12/2026**, exatamente como está abaixo (etapas, prazos, mensagens e motivos de perda). Aplicado como funil padrão do CRM Privado: `packages/crm-core/src/funis-privados.ts` + seed (`suggested: false`). O teste `funis-privados.test.ts` confere que o bloco json deste arquivo e o código são iguais. Depois disso, o dono pode editar o funil no app (Configurações); o seed não sobrescreve.

Status anterior à aprovação (histórico): **proposta para o dono aprovar (17/12/2026).** Nada aqui foi aplicado no sistema. O funil que existe hoje no CRM é o sugerido pelo seed (`Novo contato → Conversa iniciada → Proposta enviada → Negociação → Fechado / Perdido`, ver `docs/CRM_SPEC.md` §2). Este documento propõe o substituto.

Base usada: `CLAUDE.md`, `docs/CRM_SPEC.md`, `docs/CRM_PRODUTO.md`, `docs/GL12_BRAND_GUIDELINES.md`, `docs/PRODUCTS_AND_COMMERCIAL_INFORMATION.md`, `docs/ROTINAS_DE_CONTEUDO.md`, o tipo `Stage` de `packages/crm-contract/src/index.ts`, as regras de sugestão de `packages/crm-core/src/suggestions.ts` e a skill `.claude/skills/humanizer/`.

O que já se sabe da GL12 Studios pelos documentos: vende sites, sistemas e soluções digitais; a rotina de conteúdo divulga também **edição e gravação de vídeo** e **gestão de redes**; o Instagram é **@gl12studios.tec** e os vídeos terminam com "Comenta ___". Catálogo, preços, prazos de entrega, portfólio e número de WhatsApp estão **a confirmar**.

## 1. Como o funil foi pensado

Uma agência pequena que vende serviço digital costuma vender assim: a pessoa comenta num post ou chama no direct/WhatsApp, troca umas mensagens, conta o que precisa, recebe uma proposta, pede algum ajuste, diz "sim" e só então manda contrato, entrada ou material para começar. Os pontos onde a venda mais se perde são três: a primeira resposta que demora, a proposta enviada que ninguém cobra, e o "sim" que nunca vira projeto porque faltou formalizar.

Por isso o funil tem uma etapa só para o intervalo entre o "sim" e o início do projeto. O que acontece depois (produção, aprovação, entrega) fica fora deste funil, para o número de vendas fechadas não se misturar com o andamento dos projetos.

## 2. Etapas

| # | Etapa | Tipo | `staleDays` | Por que esse prazo | Critério de entrada |
|---|---|---|---|---|---|
| 1 | Novo contato | open | 1 | Lead de Instagram/WhatsApp esfria rápido; um dia sem avanço já merece lembrete. | Chegou alguém pelo direct, comentário, WhatsApp, indicação ou site e ainda não houve conversa de verdade. |
| 2 | Em conversa | open | 3 | É o ritmo normal de uma troca de mensagens; três dias parado quer dizer que a conversa morreu. | A pessoa respondeu e está falando do negócio dela, mas ainda não está claro o que ela quer contratar. |
| 3 | Briefing | open | 4 | O cliente costuma precisar juntar textos, fotos, referências ou acessos; precisa de um pouco mais de folga. | Já se sabe qual serviço interessa (site, sistema, vídeo ou redes) e estão sendo levantadas as informações para orçar: ligação marcada, perguntas enviadas ou material sendo trocado. |
| 4 | Proposta enviada | open | 3 | O sistema já avisa sozinho com 2 dias sem nenhuma atividade registrada (regra fixa de proposta); 3 dias cobre o caso em que houve conversa mas nenhuma decisão. | A proposta foi enviada ao cliente (PDF, link ou mensagem) com escopo e valor. |
| 5 | Negociação | open | 3 | Ajuste de proposta costuma ser pontual; se passar de três dias, o interesse caiu ou a bola está com alguém. | O cliente respondeu à proposta pedindo mudança de escopo, forma de pagamento ou outra condição. |
| 6 | Aguardando início | open | 2 | O cliente já disse sim; demora aqui quase sempre é esquecimento, e é a venda mais perto de entrar. | O cliente aceitou a proposta, mas ainda falta o que libera o projeto (contrato, entrada, material ou acesso: **a confirmar** qual é a regra da GL12). |
| 7 | Fechado | won | — | Etapa final; o sistema não gera lembrete em etapa ganha. | O que libera o início do projeto foi cumprido (**a confirmar**: contrato assinado, entrada paga ou os dois). A partir daqui o projeto começa. |
| 8 | Perdido | lost | — | Etapa final; o CRM exige motivo de perda ao mover para cá. | O cliente recusou, sumiu depois das tentativas combinadas, ou o pedido não é algo que a GL12 Studios faz. |

Observações sobre o comportamento do sistema, que pesaram na escolha:

- **"Proposta enviada" precisa ter a palavra "proposta" no nome.** É isso que liga a regra automática "proposta sem retorno" (`proposal_no_reply`, 2 dias sem atividade registrada). Se o nome mudar para algo como "Orçamento enviado" também funciona; "Aguardando resposta" não funcionaria.
- **"Novo contato"** também é coberto pela regra "contato novo sem atividade" (2 a 30 dias). O `staleDays` de 1 dia antecipa o lembrete.
- Um negócio pode pular etapa. Um job pequeno de edição de vídeo, por exemplo, pode ir de "Em conversa" direto para "Proposta enviada" sem briefing formal. "Negociação" também é opcional.

## 3. Mensagens de lembrete (`messageTemplate`)

Como o sistema usa as variáveis (`fillTemplate` em `packages/crm-core/src/suggestions.ts`):

- `{nome}` vira o **primeiro nome do contato**. Se o contato for cadastrado com o nome do negócio ("Padaria Central"), a mensagem sai "Oi, Padaria!". Cadastrar sempre o nome da pessoa.
- `{empresa}` vira o nome **da GL12 Studios** (marca da empresa no CRM), não o nome do negócio do cliente.
- `{responsavel}` vira o nome de quem cuida do negócio; se o negócio estiver sem responsável, some da frase e pode deixar o texto quebrado. Por isso as mensagens abaixo não usam `{responsavel}`.

Nada disso é enviado pelo sistema. O CRM mostra o rascunho para copiar ou abrir no WhatsApp; quem envia é sempre a pessoa, e pode mudar o texto antes.

Regras seguidas (skill humanizer adaptada ao pt-BR, `ORIGEM_E_USO_PT-BR.md`): frase curta, primeira pessoa, nome no começo, no máximo uma pergunta, sem "Prezado", sem "Espero que esteja bem", sem emoji, sem travessão, sem lista, e nenhum preço, desconto, prazo ou promessa.

| Etapa | Mensagem |
|---|---|
| Novo contato | `Oi, {nome}! Aqui é da {empresa}. Vi que você chamou a gente e quero entender melhor. Me conta o que você está precisando?` |
| Em conversa | `Oi, {nome}! Voltando no que a gente conversou. Posso te mandar umas perguntas rápidas pra eu entender melhor o que você precisa?` |
| Briefing | `Oi, {nome}! Pra montar sua proposta, ainda me faltam algumas daquelas informações que a gente combinou. Quer que eu te mande as perguntas de novo?` |
| Proposta enviada | `Oi, {nome}! Conseguiu ver a proposta que te mandei? Se alguma parte ficou confusa, me fala que eu explico.` |
| Negociação | `Oi, {nome}! Ainda estou com a sua proposta aberta aqui. O que ficou faltando pra você decidir?` |
| Aguardando início | `Oi, {nome}! Pra gente começar o seu projeto, só falta acertar os últimos detalhes. Ficou alguma coisa pendente do seu lado?` |

Cuidados de uso:

- Em "Briefing" e "Negociação", o negócio pode estar parado porque quem deve a próxima resposta é a GL12 (montar a proposta, revisar o ajuste). Nesse caso a mensagem não serve; o certo é fazer a parte da GL12 primeiro.
- O tom ("você" ou "tu", "está" ou "tá", com ou sem emoji) está **a confirmar**. As mensagens foram escritas num registro neutro de WhatsApp. Com 3 a 5 mensagens reais que o dono já mandou para clientes dá para ajustar à voz dele.

## 4. Motivos de perda sugeridos

1. Preço acima do que o cliente podia pagar
2. Fechou com outro fornecedor ou freelancer
3. Parou de responder
4. Adiou o projeto
5. Vai fazer por conta própria
6. Pedido fora do que a GL12 Studios faz
7. Só estava pesquisando preço

Esses motivos ficam nas configurações da empresa (`lostReasons`), não no funil. Com o tempo, o painel mostra onde as vendas mais escapam, mas só com o que foi registrado de verdade.

## 5. Riscos e dúvidas que só o dono pode confirmar

1. **Catálogo real.** Os documentos citam sites, sistemas, edição de vídeo e gestão de redes, mas `PRODUCTS_AND_COMMERCIAL_INFORMATION.md` marca o catálogo como pendente. Existe algum serviço que não aparece aqui ou algum que a GL12 não vende mais?
2. **O que é "Fechado".** Contrato assinado, entrada paga, aceite por WhatsApp? Isso define a fronteira entre "Aguardando início" e "Fechado" e muda o que o painel conta como venda.
3. **Gestão de redes é mensal?** Se for recorrente, este funil cobre só a primeira venda. Renovação, cancelamento e reajuste talvez precisem de outro funil (ou etiqueta). A confirmar.
4. **Briefing existe?** O dono faz ligação, manda questionário ou resolve tudo por WhatsApp? Se o briefing nunca é uma conversa separada, dá para juntar "Em conversa" e "Briefing" e ficar com 7 etapas.
5. **Prazos de lembrete.** 1 dia para "Novo contato" e 2 dias para "Aguardando início" são apertados de propósito. Batem com a rotina real de quem atende? Se o dono atende sozinho e gera lembrete demais, o CRM vira ruído.
6. **Quem vende.** Se só o dono atende, `{responsavel}` não faz falta. Se houver equipe, vale cadastrar o responsável em todo negócio antes de usar a variável.
7. **Tom de voz** das mensagens (ver seção 3) e uso de emoji: a confirmar.
8. **Canais de origem reais.** Instagram @gl12studios.tec está confirmado; WhatsApp comercial, site e indicação estão a confirmar (`PENDING_INFORMATION_CHECKLIST.md`).
9. **Depois do "Fechado".** Acompanhar produção, aprovação do cliente e entrega pode virar um segundo funil ("Projetos") mais tarde. Não está nesta proposta.
10. **Aplicar no sistema.** Trocar o funil é feito por um admin em Configurações (ou `PUT /pipelines/:id`). Hoje não há negócios cadastrados, então trocar etapas não esbarra no bloqueio de "etapa com negócios" (409). Nada foi aplicado.

Nota para o CRM universal: este desenho (lead de rede social, briefing, proposta, aceite, formalização) serve de base para outros negócios de serviço sob encomenda. O modelo `servicos` da edição universal já tem estrutura parecida; a etapa "Aguardando início" pode ser a diferença que vale levar para lá, se o dono aprovar aqui primeiro.

## 6. Configuração proposta (JSON)

```json
{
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
}
```
