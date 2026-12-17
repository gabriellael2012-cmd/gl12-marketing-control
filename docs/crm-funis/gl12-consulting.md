# Funil de vendas do CRM: GL12 Consulting (proposta)

> **Aprovado pelo dono em 17/12/2026**, exatamente como está abaixo (etapas, prazos, mensagens e motivos de perda). Aplicado como funil padrão do CRM Privado: `packages/crm-core/src/funis-privados.ts` + seed (`suggested: false`). O teste `funis-privados.test.ts` confere que o bloco json deste arquivo e o código são iguais. Depois disso, o dono pode editar o funil no app (Configurações); o seed não sobrescreve.

Status anterior à aprovação (histórico): **proposta para aprovação do dono, 17/12/2026.** Nada aqui foi aplicado no sistema. O funil que hoje vem do seed (`packages/crm-core/src/editions.ts`, `PRIVATE_PIPELINE_SUGGESTIONS['gl12-consulting']`) continua o mesmo até você aprovar e alguém editar em Configurações ou no seed.

Base usada: `docs/CRM_SPEC.md` (§2 funil sugerido, §2.2 próxima melhor ação), `docs/CRM_PRODUTO.md`, `docs/GL12_CONSULTING_BRAND_GUIDELINES.md`, o tipo `Stage` em `packages/crm-contract/src/index.ts`, as regras reais do servidor em `packages/crm-core/src/suggestions.ts` e `validate.ts`, e a skill `.claude/skills/humanizer/` (com o ajuste para pt-BR).

Nenhum número aqui vem de histórico real de vendas, porque ainda não existe. Os prazos (`staleDays`) são ponto de partida para revisar depois que houver negócios registrados.

## Como o sistema usa estes campos (para ler o resto)

- `staleDays`: quantos **dias corridos** (fim de semana conta) o negócio pode ficar na etapa antes de aparecer em "Próximas melhores ações". Conta a partir de quando o negócio entrou na etapa, não da data de uma reunião. Sem valor, vale o padrão da empresa (3).
- Etapa cujo nome contém "proposta" ou "orçamento" tem uma regra extra fixa no código: com 2 dias sem nenhuma atividade registrada no contato, já sugere "proposta sem retorno", mesmo que o `staleDays` seja maior.
- `messageTemplate` vira um **rascunho** com o primeiro nome do contato em `{nome}` e o nome da marca em `{empresa}` ("GL12 Consulting"). O sistema só monta o texto e o link do WhatsApp. Quem lê, ajusta e envia é sempre a pessoa.
- Não usei `{responsavel}` nos modelos: se o usuário responsável não tiver nome cadastrado, a variável fica vazia e a frase quebra ("Aqui é o , da...").

## 1. Funil proposto

Oito etapas, na ordem das colunas do kanban.

| # | Etapa | Tipo | `staleDays` | Por que esse prazo | Critério de entrada |
|---|---|---|---|---|---|
| 1 | Novo contato | open | 2 | Contato de pequeno negócio esfria rápido; dois dias sem retorno já é esquecimento. | Contato cadastrado com origem e consentimento, pedindo ajuda com CRM, planilha ou organização comercial, e ainda sem conversa sobre o problema. |
| 2 | Diagnóstico agendado | open | 7 | O diagnóstico costuma ficar para a mesma semana ou a seguinte (a confirmar); passou disso, ou a reunião não aconteceu ou o cartão não foi movido. | Dia e horário do diagnóstico combinados com o contato. Criar também uma tarefa com a data da reunião, porque o `staleDays` não sabe dessa data. |
| 3 | Diagnóstico feito | open | 3 | Aqui o próximo passo é nosso (montar a proposta); três dias parado é atraso da Consulting, não do cliente. | Diagnóstico realizado e registrado como atividade (reunião) com o que foi levantado: dor principal, o que a empresa usa hoje, quem decide. |
| 4 | Proposta enviada | open | 5 | Dá tempo de o dono do negócio ler e conversar com sócio ou contador; a regra fixa de 2 dias sem atividade já avisa antes. | Proposta escrita enviada ao contato (por WhatsApp, e-mail ou em reunião) e registrada como atividade. |
| 5 | Negociação | open | 5 | Conversa ativa sobre escopo ou pagamento não deve ficar uma semana sem resposta de nenhum lado. | O contato respondeu à proposta e está discutindo escopo, forma de pagamento ou data de início. |
| 6 | Contrato enviado | open | 3 | A decisão já foi tomada; demora na assinatura costuma ser dúvida sobre cláusula ou falta de quem assina. | Cliente disse sim e o contrato (ou aceite formal) foi enviado para assinatura. A confirmar se a Consulting usa contrato. |
| 7 | Fechado | won | não se aplica | Etapa final. | Contrato assinado ou aceite formal registrado (a confirmar se o fechamento depende de sinal ou primeiro pagamento). |
| 8 | Perdido | lost | não se aplica | Etapa final. | Negócio encerrado sem venda. O sistema exige um motivo de perda (lista na seção 3). |

### E a implantação?

Deixei a implantação **fora** deste funil. Se "Implantação" fosse uma etapa aberta depois de "Fechado", o negócio voltaria a contar como aberto e o painel deixaria de mostrar a venda como ganha. A sugestão é um segundo funil, só de entrega, para quando o dono quiser acompanhar projetos no CRM, por exemplo: Início combinado → Em implantação → Treinamento → Entregue (won) / Cancelado (lost). Os nomes e se esse funil vale a pena estão a confirmar.

## 2. Mensagens de lembrete por etapa

Regras seguidas: uma pergunta no máximo, frases curtas, "você", sem "Prezado(a)", sem "Espero que esteja bem", sem "Fico à disposição", sem emoji, sem travessão, sem preço, prazo, desconto ou promessa. Todas são rascunho para a pessoa revisar antes de mandar.

**1. Novo contato**
> Oi, {nome}, tudo bem? Aqui é da {empresa}. Recebi seu contato e queria entender o que mais está pegando hoje: vendas, financeiro ou estoque?

**2. Diagnóstico agendado**
> Oi, {nome}. Queria confirmar o nosso diagnóstico. O dia e o horário que combinamos continuam bons para você ou prefere remarcar?

Se a reunião já passou e não aconteceu, a pessoa ajusta o texto antes de enviar.

**3. Diagnóstico feito:** sem modelo de mensagem. O lembrete aqui é para a própria Consulting terminar a proposta. Mandar "estou montando a proposta" só para ganhar tempo não ajuda o cliente.

**4. Proposta enviada**
> Oi, {nome}, tudo bem? Conseguiu olhar a proposta que te mandei? Se for mais fácil, a gente passa por ela juntos numa ligação.

**5. Negociação**
> Oi, {nome}. Queria saber como ficou do seu lado a conversa sobre a proposta. Falta alguma informação minha para você decidir?

**6. Contrato enviado**
> Oi, {nome}. Vi que o contrato ainda está pendente de assinatura. Ficou alguma cláusula que você queira conversar antes?

## 3. Motivos de perda sugeridos

1. Sem retorno depois dos lembretes
2. Sem orçamento no momento
3. Decidiu adiar, não é prioridade agora
4. Escolheu outra consultoria ou um sistema pronto
5. Vai resolver por conta própria (planilha ou equipe interna)
6. Não compareceu ao diagnóstico e não remarcou
7. Fora do escopo da Consulting (ex.: site ou redes sociais)

O motivo 7 serve para pedidos que são da GL12 Studios. Passar o contato para a Studios é outra empresa no CRM e depende de consentimento do contato, então não está previsto aqui.

## 4. Riscos e dúvidas que só o dono pode confirmar

1. **O diagnóstico é gratuito ou pago?** Se for pago, "Diagnóstico feito" já é uma venda e o funil muda. Também falta confirmar formato (online ou presencial) e duração.
2. **Existe contrato formal?** Se o fechamento é só um "pode começar" no WhatsApp, a etapa "Contrato enviado" sai e o funil fica com sete etapas.
3. **O que marca o fechamento:** assinatura, aceite por escrito ou pagamento do sinal? A confirmar.
4. **Prazos (`staleDays`)** são estimativas sem histórico. Sugestão: revisar depois dos primeiros negócios reais registrados.
5. **Por onde o lead chega.** Os vídeos pedem "Comenta ___", então muito contato deve começar no Instagram, não no WhatsApp. O rascunho com link do WhatsApp só aparece quando o contato tem telefone. A confirmar se o primeiro contato será por direct.
6. **Tratamento.** Usei "você" e "a gente", com tom sério mas de conversa. Se o público pede "o senhor / a senhora", os modelos precisam mudar.
7. **Quem atende.** Se for só o dono, as mensagens em primeira pessoa ("te mandei") funcionam. Se houver equipe, cada um precisa ter o nome cadastrado no perfil caso queira usar `{responsavel}` depois.
8. **Implantação** em funil separado ou acompanhada fora do CRM (seção 1). A confirmar.
9. **Consentimento.** O CRM exige consentimento para contato comercial; o texto desse consentimento ainda está pendente (`CRM_SPEC.md` §11).
10. **Serviços e valores** (CRM, planilha financeira, estoque, controle, consultoria) e faixa de preço: a confirmar. Nenhum valor foi usado aqui.

## 5. Configuração pronta (JSON)

Formato compatível com `PipelineInput` (nomes até 40 caracteres, `staleDays` de 1 a 365, modelos até 1000 caracteres) e com `lostReasons` das configurações (até 80 caracteres cada). Etapas `won` e `lost` ficam sem `staleDays`, porque o sistema só olha etapas abertas.

```json
{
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
}
```
