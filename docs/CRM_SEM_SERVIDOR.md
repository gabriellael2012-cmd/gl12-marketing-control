# CRM sem servidor — versão 100% grátis (plano Spark do Firebase)

Decisão do dono em 21/12/2026: **"nós não vamos gastar"** e, entre as opções apresentadas, **"100% grátis, sem
cartão"**. O plano Spark não permite Cloud Run nem Cloud Functions, então o CRM deixa de ter servidor próprio:
o site fala direto com o Firestore e com o Firebase Authentication, e **toda a segurança passa para as regras do
Firestore** (`packages/crm-core/firebase/firestore.rules`).

As regras rodam nos servidores do Google, não no navegador. Por isso a regra do `CLAUDE.md` ("validar no backend,
nunca confiar só no frontend") continua cumprida: o navegador pode ser adulterado à vontade e o banco continua
recusando o que a regra não permite. O que roda no navegador (validação de formulário, permissões na tela) é só
conforto; quem decide é a regra.

Projeto do CRM Privado (GL12 Consulting): **`gl12-consulting-crm`** (a criar pelo dono no console, plano Spark).

## Arquitetura

- **Site** (Firebase Hosting, grátis): o mesmo `apps/web` / `apps/crm-universal-web`, com as mesmas telas.
- **Cliente local** (no navegador): implementa a mesma interface do `crm-ui/src/api/client.ts` (as ~40 operações),
  chamando os serviços do `@gl12/crm-core` direto, com um adaptador do SDK cliente do Firestore no lugar do
  Admin SDK. As telas não mudam.
- **Regras do Firestore**: escopo por empresa, papel por empresa, e-mail confirmado, login recente para ações
  sensíveis, "sair de todos os aparelhos", auditoria obrigatória, convites, equipe.
- **Sem chave de conta de serviço** em lugar nenhum. Scripts de primeiro acesso rodam no Cloud Shell com o login
  do dono (modo Google Cloud, já feito em 21/12).

## Modelo de dados (mudanças)

1. **Revisão + auditoria amarrada.** Todo documento `crm_*` ganha `rev` (1 na criação, +1 a cada alteração). A regra
   só aceita a alteração se, **no mesmo lote**, existir a linha de auditoria `crm_audit/{coleção}~{id}~{rev}` com o
   autor = usuário logado e a hora = hora do servidor. Exclusão: `crm_audit/{coleção}~{id}~{rev+1}`. Resultado:
   não existe gravação sem auditoria, e duas pessoas editando o mesmo registro não se atropelam (o `rev` faz o papel
   da checagem de "mudou desde que você abriu").
2. **Auditoria**: só inserção (nunca alteração nem exclusão), leitura só do administrador da empresa.
3. **Equipe**: o papel na empresa sai de `users/{uid}` e vai para `crm_members/{empresa}_{uid}` (nome + papel,
   visível para quem é da empresa). O e-mail fica em `crm_member_emails/{empresa}_{uid}`, visível só para o
   administrador — o atendente continua sem ver o e-mail dos colegas. `users/{uid}` guarda só o perfil (nome, data de
   "sair de todos os aparelhos") e só o próprio usuário lê.
4. **Nunca sem administrador**: `crm_companies/{empresa}.adminCount`, atualizado no mesmo lote que muda papéis; a
   regra recusa ficar com zero.
5. **Convites**: o código do convite é o id do documento (aleatório, impossível de adivinhar). Qualquer pessoa logada
   pode abrir um convite pelo código (não pode listar). Aceitar = criar o próprio `crm_members` com o papel do convite,
   só se o e-mail logado for o do convite, confirmado, dentro da validade, e marcando o convite como aceito no mesmo lote.
6. **Plataforma (universal)**: `crm_platform/config.adminUids`, gravado só pelo console/script do dono.

## O que fica igual

Telas, funis, contatos, negócios, tarefas, sugestões, painel, importação de CSV (passa a ser lida no navegador),
exportação, configurações, marca por empresa, convites, papéis (admin / gestor / atendente), atendente vendo só o que
é dele ou sem dono, e-mail confirmado obrigatório (com exceção para o dono), login recente para convidar, mudar papel,
remover, apagar contato e exportar, "sair de todos os aparelhos", auditoria de tudo.

## O que fica mais fraco ou sai (dito ao dono antes da escolha)

| Recurso | Antes (com servidor) | Agora (Spark) |
|---|---|---|
| Limite de tentativas por IP (aceitar convite) | servidor contava tentativas | **sai**; o código do convite é aleatório e longo, adivinhar é inviável |
| "Ocultar valores do atendente" | servidor tirava o valor da resposta | **só visual**: a tela esconde, mas o valor continua no documento que o atendente pode ler |
| Auditoria da exportação LGPD | servidor gravava sempre | o site grava, mas um navegador adulterado pode exportar sem registrar (os dados exportados são os mesmos que ele já pode ver) |
| Máscara de dado pessoal na auditoria | servidor garantia | o site aplica; quem lê a auditoria é só o administrador, que já vê os dados |
| App Check obrigatório | opcional no servidor | continua opcional (no console do Firebase) |
| `TRUST_PROXY` e cabeçalhos da API | existiam | não existem mais (não há API) |
| E-mails da equipe para o gestor | gestor via | **só o administrador** vê os e-mails (gestor vê nome e papel) |
| Aviso de contato duplicado para o atendente | olhava o banco inteiro | olha só os contatos que ele pode ver (dele ou sem dono) |
| Atendente renomeia contato | o nome mudava em todos os negócios | muda nos negócios que ele vê; nos de outro dono fica o nome antigo até alguém editar |
| E-mail do convite | só o servidor lia | quem tem o código do convite consegue ler o e-mail convidado (o código é longo e aleatório) |
| "Sair de todos os aparelhos" | derrubava o login no Firebase | **bloqueia o CRM** em todos os aparelhos (o banco recusa); o login do Firebase em si só expira sozinho (até 1 h) |
| Contagens dentro de uma gravação | dentro da transação | lidas logo antes (ex.: "último administrador" — a regra do banco garante mesmo assim) |

Cotas grátis do Spark (por dia): 50 mil leituras, 20 mil gravações, 20 mil exclusões; 1 GiB de banco; login por
e-mail ilimitado na prática para o tamanho do CRM. Passando da cota, o Firebase **para de atender até o dia seguinte —
não cobra nada**, porque não há cartão.

## Etapas

1. Regras do Firestore + testes no emulador (acesso permitido e negado, papel por papel).
2. Núcleo rodando no navegador (adaptador + `rev`/auditoria + cliente local) e os testes do núcleo passando contra o
   emulador **com as regras ligadas**.
3. Sites ligados direto no Firebase; seeds e primeiro acesso; e2e das duas edições.
4. Publicação grátis: script só com Hosting + regras + índices (sem Cloud Run, sem cartão). O dono roda.

A versão com servidor (Cloud Run, `deploy/crm-api.Dockerfile`) fica no repositório para o dia em que valer a pena.

## Como ficou (22/12/2026) — Etapas 1 a 4 prontas, nada publicado

- **Regras**: `packages/crm-core/firebase/firestore.rules` — 38 testes papel por papel (`apps/api/src/rules.test.ts`).
- **Núcleo no navegador**: `packages/crm-core/src/web/` (`createLocalApi`, adaptador `webFirestore`, equipe e convites).
  Responde as mesmas rotas `/api/crm` dentro do navegador; as telas não mudaram. Testes ponta a ponta contra o emulador
  com as regras ligadas: `apps/api/src/local-api.test.ts`.
- **Sites**: com `VITE_CRM_SEM_SERVIDOR=true` (`apps/web`, `apps/crm-universal-web`) o site usa o núcleo local.
  Sem essa variável continua igual à versão com servidor.
- **e2e**: `npm run e2e:crm:sem-servidor` (as duas edições, navegador de verdade, emulador com regras).
- **Funil**: enquanto uma mudança de etapa grava, aparece "Salvando…" e o navegador avisa se a pessoa tentar fechar
  a página (sem servidor a gravação leva um pouco mais).
- **Publicação grátis**: `deploy/publicar-crm-gratis.sh privado|universal <projeto>` — Hosting + regras + índices +
  primeiro acesso (`packages/crm-core/scripts/primeiro-acesso-sem-servidor.ts`). Para se o projeto tiver faturamento
  ligado. Configuração do site: `apps/*/firebase.gratis.json` (sem `/api`, CSP liberando só `firestore.googleapis.com`
  a mais). **Quem roda é o dono.**

### O que falta — trabalho manual do dono (por último)

1. Criar o projeto **`gl12-consulting-crm`** em https://console.firebase.google.com → Adicionar projeto → **sem**
   Google Analytics → plano **Spark** (não cadastrar cartão). Se o nome já existir, o console sugere outro id: anote o
   id final.
2. No console do projeto: **Authentication → Começar → E-mail/senha → Ativar → Salvar** (o script tenta ligar
   sozinho; se não conseguir, ele para e pede isso).
3. No Cloud Shell (https://shell.cloud.google.com), logado na mesma conta:
   ```
   git clone https://github.com/gabriellael2012-cmd/gl12-marketing-control.git
   cd gl12-marketing-control && git checkout claude/rotinas-tres-marcas-1796869999
   bash deploy/publicar-crm-gratis.sh privado gl12-consulting-crm
   ```
   Digitar `PUBLICAR`, depois o seu e-mail e nome. Abrir o link de senha que aparece, definir a senha e entrar em
   `https://gl12-consulting-crm.web.app/login`.

## Prioridade

Decisão do dono em 21/12/2026: **"vamos deixar esse projeto por último"**. O CRM sem servidor fica parado até o
resto (conteúdo/historinhas) estar em dia; só retomar quando o dono pedir. Nada foi publicado.

## Andamento da Etapa 1 (21/12/2026) — pausada a pedido do dono (prioridade: historinhas)

Testado no emulador (experimentos descartáveis, nada publicado):

- Lista com filtro `ownerId in [eu, '']` passa na regra "atendente só vê o que é dele ou sem dono"; lista sem o filtro é
  recusada. Logo o site **tem** de mandar o filtro, e o banco garante.
- Atividades: regra que consulta o contato da atividade (`get(contato).ownerId`) funciona em lista filtrada por
  `contactId` — permitida para contato visível, recusada para contato de outro atendente. Não precisa copiar o dono.
- Lote com 200 pares documento + auditoria passou no emulador. **Atenção:** o Firebase real limita as consultas da regra
  a 20 por lote; o emulador não cobra esse limite. O cliente local vai gravar em lotes pequenos (até 3 itens por lote)
  até isso ser conferido no projeto real.

Decisões de desenho já fechadas (para quem retomar):

- Id da auditoria: `crm_audit/{coleção}~{id}~{rev}`; exclusão usa `rev+1`. A ação (criar/alterar/excluir) é deduzida
  pela regra comparando o documento antes e depois do lote. Na criação o `rev` é livre (o site usa a hora em ms), para
  que um registro apagado e recriado com o mesmo id (ex.: membro removido e convidado de novo) não esbarre numa
  auditoria antiga. Auditoria sem documento (exportação, importação, sair dos aparelhos): `crm_audit/free~{aleatório}`.
- `users/{uid}` passa a ser obrigatório para quem usa o CRM e guarda também `emailExempt` e `platformAdmin` — campos
  que o navegador nunca grava (só o script do dono). Isso economiza consultas da regra.
- "Sair de todos os aparelhos": `users/{uid}.sessionsRevokedAt` (segundos); a regra recusa token com `auth_time`
  anterior. Login recente = `auth_time` com até 10 min (igual ao servidor), exigido para convidar, mudar papel, remover,
  apagar contato, sair dos aparelhos e mudar a marca.
- `crm_companies.adminCount` + `adminChange` (id do membro alterado no mesmo lote): a regra confere que a contagem mudou
  exatamente o que o papel daquele membro mudou e que nunca fica abaixo de 1.
- Dono de registro: precisa ser membro da empresa (`crm_members/{empresa}_{dono}` existe) ou vazio; atendente só cria e
  assume para si; negócio/tarefa/sugestão de atendente só apontam para contato/negócio que ele vê.

Próximo passo ao retomar: escrever `packages/crm-core/firebase/firestore.rules` com esse desenho e os testes papel por
papel.
