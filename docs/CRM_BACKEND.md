# CRM_BACKEND.md — servidor dos dois CRMs (privado e universal)

Atualizado em 17/12/2026 (agente BACK; finalização: contrato v1.2/v1.3 e segurança — ver `docs/CRM_SEGURANCA.md`). Contrato da API: `packages/crm-contract/src/index.ts` (fonte de verdade).
Produto e divisão de pastas: `docs/CRM_PRODUTO.md`. Desenho e fases: `docs/CRM_SPEC.md`.

## 1. Onde está cada coisa

| Pasta | O que tem |
|---|---|
| `packages/crm-core/src` | Núcleo: `createCrmRouter({ db, auth \| authenticate, edition, ... })`, regras, permissões, repositório, serviços, testes |
| `packages/crm-core/firebase` | **Arquivos do Firebase das duas edições**: `firestore.rules`, `firestore.indexes.json`, `firebase.privado.json`, `firebase.universal.json` |
| `packages/crm-core/scripts/emulador-usuario.ts` | Cria usuário de login **só no emulador** (com papéis por empresa) para testar telas/E2E |
| `packages/crm-core/scripts/novo-cliente.ts` | Cria a empresa de um cliente novo (universal): configurações com nome/cor/logo, funil de um modelo e convite do 1º admin. Por padrão **só no emulador**; projeto real só com `--projeto-real` e autorização. `npm run novo-cliente` em `apps/crm-universal-api`. Ver `docs/PLAYBOOK_NOVO_CRM.md` |
| `apps/api` | Servidor do Marketing Control + **CRM Privado** (`edition: 'privado'`), porta 3001 |
| `apps/api/scripts/seed-privado.ts` | Seed idempotente das 3 empresas + funil e motivos de perda aprovados em `docs/crm-funis/` (sem contato/negócio; nunca sobrescreve funil existente; `--reaplicar-sugestoes` atualiza só sugestão antiga sem negócio) |
| `apps/crm-universal-api` | Servidor do **CRM Universal** (`edition: 'universal'`), porta 3002 |

Por que os arquivos do Firebase ficam no `crm-core`: as regras e os índices são **os mesmos** para as duas
edições (as consultas são do núcleo), mas cada edição usa **outro projeto Firebase**. Um arquivo só evita que
um dos dois fique desatualizado. O Firebase CLI exige que regras/índices estejam na pasta do `firebase.json`,
por isso as duas configurações (`firebase.privado.json` e `firebase.universal.json`) ficam ao lado deles e os
scripts usam `firebase -c ../../packages/crm-core/firebase/firebase.<edição>.json`.

Módulos do núcleo (`packages/crm-core/src`): `router.ts` (rotas), `auth.ts` (requireAuth), `permissions.ts`
(matriz de papéis, empresa da requisição), `repo.ts` (escopo por empresa + auditoria no mesmo lote + controle de
concorrência), `contacts.ts`, `deals.ts`, `pipelines.ts`, `tasks.ts`, `suggestions.ts` (próxima melhor ação),
`importer.ts` (CSV), `dashboard.ts`, `settings.ts` (configurações e sessão), `team.ts` (equipe e convites),
`platform.ts` (criar empresa na universal; seed da privada), `editions.ts` (empresas fixas, marcas, modelos de
funil), `http.ts` (CORS, cabeçalhos, limite de requisições, erros), `firebase-env.ts` (Firebase pelo ambiente).

## 2. Como rodar

Pré-requisitos: Node 22, Java 21 (emulador). **Use firebase-tools 15** (o 16 exige Java 25). O `firebase` fica
em `apps/api/node_modules/.bin`, por isso o PATH abaixo.

```bash
# Testes de todo o backend (núcleo + servidor privado + servidor universal), no emulador:
cd apps/api && PATH=$PWD/node_modules/.bin:$PWD/../../node_modules/.bin:$PATH npm test
# Só o núcleo + servidor universal, no emulador do projeto universal:
cd apps/crm-universal-api && PATH=$PWD/../api/node_modules/.bin:$PWD/../../node_modules/.bin:$PATH npm test
# Tipos (cada pacote):
(cd packages/crm-core && npx tsc --noEmit -p .); (cd apps/api && npx tsc --noEmit -p .); (cd apps/crm-universal-api && npx tsc --noEmit -p .)
```

Desenvolvimento local com emulador (nenhuma credencial real):

```bash
# CRM Privado: sobe Firestore+Auth (8080/9099), roda o seed e o servidor (3001)
cd apps/api && PATH=$PWD/node_modules/.bin:$PWD/../../node_modules/.bin:$PATH npm run dev:emulador
# usuário de teste (outro terminal, mesmas variáveis do emulador):
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 FIREBASE_PROJECT_ID=demo-gl12 \
  npm run emulador:usuario -- --email=dono@teste.invalid --senha=senha-teste --nome="Dono Teste" --papeis=gl12-studios:admin,gl12-consulting:admin,surgilar:admin

# CRM Universal: Firestore+Auth em 8180/9199, servidor em 3002
cd apps/crm-universal-api && PATH=$PWD/../api/node_modules/.bin:$PWD/../../node_modules/.bin:$PATH \
  PLATFORM_ADMIN_UIDS=plataforma-dev npm run dev:emulador
FIRESTORE_EMULATOR_HOST=127.0.0.1:8180 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9199 FIREBASE_PROJECT_ID=demo-crm-universal \
  npm run emulador:usuario -- --uid=plataforma-dev --email=plataforma@teste.invalid --senha=senha-teste
```

O front da universal, no emulador, deve apontar o Auth para `http://127.0.0.1:9199` (`VITE_AUTH_EMULATOR_URL`),
porque o emulador da universal usa portas próprias para poder rodar junto com o da privada.

Produção: **não há deploy** (exige autorização). `npm start` usa `tsx` (o núcleo é exportado como código
TypeScript); empacotar para produção (bundle) é tarefa da etapa de deploy.

## 3. Variáveis de ambiente (sem valores secretos)

| Variável | Onde | Para quê |
|---|---|---|
| `PORT` | as duas | porta (privado 3001, universal 3002) |
| `NODE_ENV` | as duas | `production` liga HSTS e zera as origens CORS padrão |
| `CORS_ORIGINS` | as duas | origens do front, separadas por vírgula. Sem valor: só `localhost`/`127.0.0.1` nas portas 5173, 5174, 4173, 4174 em dev; **nenhuma** em produção. `*` é recusado |
| `FIREBASE_SERVICE_ACCOUNT` | as duas | **segredo** (JSON ou base64) — só no gerenciador de segredos; projetos diferentes em cada edição |
| `FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST` + `FIREBASE_PROJECT_ID`/`GCLOUD_PROJECT` = `demo-*` | as duas | modo emulador: inicializa sem credencial. Se os hosts estiverem definidos e o projeto não for `demo-*`, o servidor recusa |
| `PLATFORM_ADMIN_UIDS` | universal | uids que podem criar empresas (`POST /platform/companies`). Vazio = ninguém |
| `EMAIL_VERIFICATION_EXEMPT_UIDS` | as duas | uids isentos de e-mail confirmado (decisão do dono: só ele). Vazio = ninguém. Para todos os outros, **toda rota** exige `email_verified` no token (403 `code: 'email_not_verified'`) — inclusive no emulador |
| `RECENT_LOGIN_MAX_AGE_SEC` | as duas | login recente exigido nas ações sensíveis (padrão 600 s; aceita só 1–600, ou seja, só deixa mais rígido) |
| `APP_CHECK_ENFORCE` | as duas | `true` exige `X-Firebase-AppCheck` válido em `/api` (padrão desligado) |
| `TRUST_PROXY` | as duas | quantos proxies ficam na frente (0 a 5; vazio = 0), para o limite por IP usar o IP real. Cloud Run direto: `1`; Hosting → Cloud Run: em geral `2` (confirmar no 1º deploy, ver `docs/CRM_SEGURANCA.md`). Valor inválido impede o servidor de subir |
| `TRUST_PROXY_DEBUG` | as duas | `1` registra UMA vez quantos endereços chegam no `X-Forwarded-For` (sem registrar IP), para acertar o `TRUST_PROXY`; depois apagar |

## 4. Coleções (Firestore; todas com `companyId`, exceto `users`)

| Coleção | Conteúdo |
|---|---|
| `crm_companies/{companyId}` | nome da empresa (privado: criado pelo seed; universal: pela plataforma) |
| `crm_settings/{companyId}` | etiquetas, motivos de perda (empresa nova da universal começa com os padrão do modelo de funil, `PIPELINE_TEMPLATES` em `editions.ts`; na privada, os de `docs/crm-funis/`), `hideValuesFromAtendente`, `defaultStaleDays`, marca (só universal; na privada a marca vem do código) |
| `crm_contacts` | contatos (+ `searchName` sem acento para busca) |
| `crm_activities` | histórico (nota, ligação, mensagem, reunião; `etapa` e `tarefa` gerados pelo sistema) |
| `crm_content_sources` | origens de conteúdo (vídeo/post/anúncio) |
| `crm_pipelines` | funis com etapas (`id` estável, `kind` open/won/lost, `staleDays`, `messageTemplate`); `suggested: true` quando nasceu de modelo ainda não revisado (universal); os funis da privada vêm aprovados (`false`); editar no app grava `false` |
| `crm_deals` | negócios (`valueCents`, `status` = kind da etapa, `stageEnteredAt`, `contactName` e `contentSourceId` desnormalizados do contato) |
| `crm_tasks` | tarefas (`dueAt`, `status`, `doneAt`, `suggestionKey`) |
| `crm_suggestions/{sha256(companyId+chave)}` | decisões da próxima melhor ação (accepted/snoozed/dismissed, `until`, `taskId`) |
| `crm_invites` | convites (código de 192 bits, expira em 7 dias, revogado/aceito) |
| `crm_audit` | auditoria só-inserção: quem, quando, coleção, id, antes/depois **com dados pessoais mascarados** (`[dado pessoal]`, inclusive campos aninhados como `consent.text` e textos livres como `lostReason`; código de convite `[segredo]`). Também registra "sair de todos os aparelhos" (`crm_sessions`, uma linha por empresa da pessoa) |
| `users/{uid}` | `companyRoles: { [companyId]: papel }` + `companyIds` (em sincronia, para listar membros) + e-mail/nome. O formato antigo (`companyIds` + `role` único) continua aceito e é migrado na primeira escrita |

## 5. Índices compostos

Todos em `packages/crm-core/firebase/firestore.indexes.json` (24). **Cada arquivo de teste registra todas as
consultas que faz e, no fim, confere que cada consulta que precisa de índice composto tem um índice EXATO no
arquivo** (`installIndexGuard` em `src/test/helpers.ts`) — o emulador não exige índice, a produção exige.
Regras usadas na checagem: só igualdades → índices automáticos; igualdade + ordem/desigualdade → índice composto;
soma (`sum`) inclui o campo somado. A junção automática de índices **não conta** (revisão de 17/12): ela não é
garantida em produção para igualdade + ordem.

**Lista de contatos (decisão da revisão de 17/12).** Em vez de criar um índice para cada combinação de filtros
(dono × canal × etiqueta × origem × busca, com 2 papéis, daria dezenas de índices), a consulta usa **no máximo
um filtro no Firestore**, sempre com a ordem por nome (`searchName`, e o id para desempatar), e aplica os demais
filtros **em memória** (`contactListPlan` em `contacts.ts`). Prioridade do filtro que vai ao Firestore: busca
exata (telefone, e-mail ou @) → dono (no atendente, `ownerId in [ele, '']`) → etiqueta → origem → canal; a busca
por nome (prefixo) vai sempre ao Firestore como intervalo em `searchName`. Assim bastam os 8 índices
`companyId + <campo> + searchName` que já existem. Com filtro em memória, cada página lê em lotes de 200 e para
em no máximo **1000 documentos lidos por página** (`CONTACT_SCAN`); se o teto chegar antes de completar a página,
a resposta traz o que achou (pode ser uma página **vazia**) e um `next` que continua do ponto em que parou (nada
é perdido nem repetido). Página vazia com `next` **não** quer dizer "nada encontrado": a tela continua buscando
sozinha ("Procurando…") por até 5 páginas vazias seguidas e, se ainda houver `next`, mostra "Ainda não
encontramos" com o botão "Continuar procurando"; "Nenhum contato encontrado" só aparece quando não há mais `next`.
A consulta da lista na tela não recarrega ao voltar o foco para a janela e fica válida por 2 min; criar, editar,
apagar e importar contatos a atualizam na hora. O teste `src/indices.test.ts` monta **todas** as combinações de filtros para admin e
atendente (360 consultas de contatos), confere que cada uma usa índice exato e devolve exatamente o resultado
esperado, testa a paginação com lotes e teto pequenos, e faz o mesmo levantamento para negócios (só igualdades,
ordem pelo id: nenhum índice composto), tarefas (todos os escopos × dono × contato), sugestões e painel.

## 6. Decisões

- **Papéis por empresa**: o middleware carrega `companyRoles`; o router resolve a empresa da requisição
  (`X-Company-Id`, só se for do usuário) e o papel NELA. Usuário sem empresa entra (vê `/session`, aceita
  convite) e as rotas de empresa respondem 403.
- **Privado**: empresas e marcas fixas no código (`editions.ts`); empresa fora da lista é ignorada mesmo se
  estiver no `users/{uid}`; `PATCH /settings` com `branding` → 400.
- **Atendente**: vê/age só no que é dele ou sem dono (contatos, negócios, tarefas, sugestões, painel);
  cria sempre para si; não passa registro para outra pessoa; sem valores quando a empresa esconde
  (`valueCents` some das respostas; o painel responde `valuesHidden: true` e valores 0).
- **Painel** aberto aos três papéis, com o escopo acima; números por agregação (`count`/`sum`) do Firestore.
- **Tarefas**: escopos sem sobreposição — `overdue` = abertas com vencimento antes de agora; `today` = abertas
  que ainda vencem hoje (fuso America/Sao_Paulo); `upcoming` = de amanhã em diante. Concluir gera atividade
  `tarefa` no contato; reabrir apaga `doneAt`. Padrão do responsável: quem criou.
- **Próxima melhor ação v1** (sem IA, nada sai do sistema): regras em `suggestions.ts`; etapa de proposta =
  nome contém "proposta" ou "orçamento" (sem acento); chave = regra + alvo + início da situação (ex.:
  `deal_stale:<negócio>:<etapa>:<entrada na etapa>`), então a mesma situação mantém a chave e uma situação nova
  gera outra. `{nome}` = primeiro nome do contato, `{empresa}` = nome de exibição da empresa, `{responsavel}` =
  nome do responsável. Aceitar sem `dueAt` → vence em 1 hora. Decidir uma sugestão que não está mais valendo → 404.
- **Concorrência**: toda atualização usa a versão lida do documento; se alguém mudou no meio, 409 (não sobrescreve).
- **Convites**: aceitar exige login com o **mesmo e-mail** e **e-mail confirmado** (desde a v1.3 o e-mail
  confirmado vale para toda rota; exceto uids em `EMAIL_VERIFICATION_EXEMPT_UIDS`; no emulador, o script
  `emulador-usuario` cria usuários já confirmados); expirado, revogado ou já usado → 410; tudo em transação (uso
  único). Nada é enviado pelo CRM: o admin copia o código/link. `GET /invites/:code` (v1.2) mostra a prévia (empresa,
  marca, papel, validade, e-mail mascarado `m•••@dominio`, situação e o que impede o aceite) sem expor o e-mail
  completo nem o código.
- **Segurança (v1.3)**: token conferido com revogação (`verifyIdToken(t, true)`); login recente (`auth_time` ≤ 10
  min) nas ações sensíveis → 403 `code: 'reauth_required'`; `POST /session/revoke` (sair de todos os aparelhos,
  `revokeRefreshTokens`); App Check opcional; logs passam por `logError`, que mascara e-mail, números e tokens.
  Detalhes e testes: `docs/CRM_SEGURANCA.md`.
- **Plataforma (v1.2)**: `GET /platform/companies` (universal, só admin da plataforma) lista as empresas, mais
  recentes primeiro, com número de membros e de convites pendentes (sem dado de contato/negócio).
- **Negócio (v1.2)**: `PATCH /deals/:id` com `valueCents: null` apaga o valor.
- **Importação (v1.2)**: cada linha da prévia traz `status` (`valid`/`duplicate`/`invalid`); `ok: true` também em
  duplicado (a linha é válida, mas nunca é gravada: com `skipDuplicates` é pulada, sem ele vira erro).
- **Último admin**: mudar papel/remover que deixaria a empresa sem admin → 409 (em transação).
- **Equipe (v1.4/v1.5/v1.6)**: `GET /members` devolve o membro completo para admin/gestor; para o atendente, `uid`,
  nome e (v1.6) papel, sem e-mail nem data de entrada, e, para contas antigas sem nome, `emailHint` com o e-mail
  mascarado (`m•••@dominio`). Com isso o atendente vê a aba Equipe só para consulta. Convidar, mudar papel, remover
  membro e listar/revogar convites continuam só para admin (403 para gestor e atendente).
  `POST /members/invite` exige login recente. Ao criar a conta e ao aceitar o convite, a tela pede "Seu nome"
  (obrigatório; 2 a 80 caracteres, com letras, sem @ < >, validado também no servidor por `displayNameProblem` do
  contrato); o nome vai no corpo de `POST /invites/:code/accept` e é gravado em `users/{uid}` e no Firebase Auth
  (`updateDisplayName`, que usa `updateUser` do Admin SDK; se só essa parte falhar, o aceite vale e o erro vai ao log).
- **Sair de todos os aparelhos**: a linha de auditoria é gravada ANTES de revogar; se a gravação falhar, nada é
  revogado e a pessoa vê o erro.
- **Funil × negócio (v1.4)**: editar o funil (contar negócios nas etapas removidas e gravar) e criar/mover
  negócio (conferir a etapa no funil e gravar) rodam em transações que leem o mesmo funil (`repo.transaction`):
  se as duas coisas acontecem ao mesmo tempo, uma delas é repetida com o estado novo e nunca sobra negócio numa
  etapa que não existe mais (teste "remover etapa e mover negócio para ela ao mesmo tempo").
- **Apagar contato (LGPD)**: só admin; leva atividades, negócios, tarefas e as decisões sobre sugestões
  (`crm_suggestions`) do contato e dos negócios dele; exportação (admin/gestor) fica
  registrada na auditoria (`crm_exports`, sem dados pessoais).
- **Importação**: `;` ou `,` (o que aparecer mais no cabeçalho fora de aspas), BOM, aspas; até 2 MB e 2000
  linhas; `row` = número da linha no arquivo (cabeçalho = 1); a confirmação revalida tudo e audita (`crm_imports`).
- **Limites de requisição** (em memória, por instância): 120 escritas/min por usuário; aceite de convite 10 por
  15 min por usuário e 30 por IP; prévia do convite 60 por 15 min por usuário; ações sensíveis 30 por 15 min por
  usuário → 429 com `Retry-After`.
- **Erros**: sempre `{ error }` em português; detalhes internos só no log. Corpo JSON até 100 KB (3 MB na importação).

## 7. Limites conhecidos

- Busca por nome é por **início** do nome. Na lista de contatos, com filtros combinados, cada página lê no máximo
  1000 contatos (o resto continua pelo `next`); em empresas muito grandes uma combinação rara pode trazer páginas
  com poucos itens.
- Limite de requisições é por instância (com várias instâncias, cada uma conta separado).
- Painel: considera até 20 funis e 200 origens de conteúdo; faz ~3 agregações por origem e 2 por etapa.
- Próxima melhor ação: até 50 itens por regra/etapa e 100 sugestões devolvidas; calculada na hora (sem fila).
- Importação acima de ~200 linhas grava em lotes sequenciais (cada lote é atômico, o conjunto não).
- Membros listados: até 500 por empresa. Responsável removido da empresa continua como `ownerId` dos registros.
- `npm start` roda com `tsx`; empacotamento para produção fica para a etapa de deploy.
- O `firebase-tools` tenta buscar avisos em `firebase-public.firebaseio.com` ao iniciar (bloqueado neste
  ambiente; não afeta os testes).
