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
| `TRUST_PROXY` | as duas | `1` atrás de proxy (Cloud Run), para o limite por IP usar o IP real |

## 4. Coleções (Firestore; todas com `companyId`, exceto `users`)

| Coleção | Conteúdo |
|---|---|
| `crm_companies/{companyId}` | nome da empresa (privado: criado pelo seed; universal: pela plataforma) |
| `crm_settings/{companyId}` | etiquetas, motivos de perda, `hideValuesFromAtendente`, `defaultStaleDays`, marca (só universal; na privada a marca vem do código) |
| `crm_contacts` | contatos (+ `searchName` sem acento para busca) |
| `crm_activities` | histórico (nota, ligação, mensagem, reunião; `etapa` e `tarefa` gerados pelo sistema) |
| `crm_content_sources` | origens de conteúdo (vídeo/post/anúncio) |
| `crm_pipelines` | funis com etapas (`id` estável, `kind` open/won/lost, `staleDays`, `messageTemplate`); `suggested: true` quando nasceu de modelo ainda não revisado (universal); os funis da privada vêm aprovados (`false`); editar no app grava `false` |
| `crm_deals` | negócios (`valueCents`, `status` = kind da etapa, `stageEnteredAt`, `contactName` e `contentSourceId` desnormalizados do contato) |
| `crm_tasks` | tarefas (`dueAt`, `status`, `doneAt`, `suggestionKey`) |
| `crm_suggestions/{sha256(companyId+chave)}` | decisões da próxima melhor ação (accepted/snoozed/dismissed, `until`, `taskId`) |
| `crm_invites` | convites (código de 192 bits, expira em 7 dias, revogado/aceito) |
| `crm_audit` | auditoria só-inserção: quem, quando, coleção, id, antes/depois **com dados pessoais mascarados** (`[dado pessoal]`; código de convite `[segredo]`) |
| `users/{uid}` | `companyRoles: { [companyId]: papel }` + `companyIds` (em sincronia, para listar membros) + e-mail/nome. O formato antigo (`companyIds` + `role` único) continua aceito e é migrado na primeira escrita |

## 5. Índices compostos

Todos em `packages/crm-core/firebase/firestore.indexes.json` (24). **Cada arquivo de teste registra todas as
consultas que faz e, no fim, confere que cada consulta que precisa de índice composto está coberta pelo
arquivo** (`installIndexGuard` em `src/test/helpers.ts`) — o emulador não exige índice, a produção exige.
Regras usadas na checagem: só igualdades → índices automáticos; igualdade + ordem/desigualdade → índice composto
(ou junção de índices com o mesmo sufixo, que o Firestore faz sozinho); soma (`sum`) inclui o campo somado.
A lista de negócios usa só igualdades (ordem pelo id), então nenhuma combinação de filtros exige índice novo.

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
- **Apagar contato (LGPD)**: só admin; leva atividades, negócios e tarefas; exportação (admin/gestor) fica
  registrada na auditoria (`crm_exports`, sem dados pessoais).
- **Importação**: `;` ou `,` (o que aparecer mais no cabeçalho fora de aspas), BOM, aspas; até 2 MB e 2000
  linhas; `row` = número da linha no arquivo (cabeçalho = 1); a confirmação revalida tudo e audita (`crm_imports`).
- **Limites de requisição** (em memória, por instância): 120 escritas/min por usuário; aceite de convite 10 por
  15 min por usuário e 30 por IP; prévia do convite 60 por 15 min por usuário; ações sensíveis 30 por 15 min por
  usuário → 429 com `Retry-After`.
- **Erros**: sempre `{ error }` em português; detalhes internos só no log. Corpo JSON até 100 KB (3 MB na importação).

## 7. Limites conhecidos

- Busca por nome é por **início** do nome; combinações de 3+ filtros na lista de contatos dependem da junção
  automática de índices do Firestore — se a produção pedir um índice extra, o erro traz o link para criá-lo.
- Limite de requisições é por instância (com várias instâncias, cada uma conta separado).
- Painel: considera até 20 funis e 200 origens de conteúdo; faz ~3 agregações por origem e 2 por etapa.
- Próxima melhor ação: até 50 itens por regra/etapa e 100 sugestões devolvidas; calculada na hora (sem fila).
- Importação acima de ~200 linhas grava em lotes sequenciais (cada lote é atômico, o conjunto não).
- Membros listados: até 500 por empresa. Responsável removido da empresa continua como `ownerId` dos registros.
- `npm start` roda com `tsx`; empacotamento para produção fica para a etapa de deploy.
- O `firebase-tools` tenta buscar avisos em `firebase-public.firebaseio.com` ao iniciar (bloqueado neste
  ambiente; não afeta os testes).
