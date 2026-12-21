# CRM_SEGURANCA.md — segurança dos dois CRMs (privado e universal)

Atualizado em 17/12/2026. Vale para as duas edições, porque as duas usam o mesmo núcleo
(`packages/crm-core` no servidor e `packages/crm-ui` na tela).

Este documento tem quatro partes:

1. o que já está no código, com o teste que prova cada item;
2. onde os CRMs vão ficar no ar;
3. como publicar (passo a passo para o dono; nada disso foi feito);
4. o checklist do que o dono precisa ligar no console do Firebase e do Google Cloud no dia da publicação.

Nada foi publicado, ligado em projeto real ou enviado. Todos os testes rodam nos emuladores do Firebase
(projetos `demo-*`), sem credencial real. No emulador nenhum e-mail sai: o emulador guarda o link, e os testes
o leem pela API REST dele.

## 1. O que está implementado (e o teste que prova)

Arquivos de teste citados:

- **núcleo, no emulador:** `packages/crm-core/src/seguranca.test.ts`, `contrato-v12.test.ts`, `http.test.ts`, `team.test.ts` (rodam com `npm run test:crm:privado`);
- **servidor privado:** `apps/api/src/app.test.ts`;
- **tela (Vitest):** `packages/crm-ui/src/test/seguranca.test.tsx` (`npm run test:crm:ui`);
- **ponta a ponta, navegador real:** `e2e/crm/flows.mjs`, `privado.test.mjs`, `universal.test.mjs` (`npm run e2e:crm`).

| Proteção | Como funciona | Teste |
|---|---|---|
| **Esqueci minha senha** | Botão na tela de entrada (as duas edições). Chama `sendPasswordResetEmail` do Firebase. A resposta é sempre a mesma, exista a conta ou não: "Se houver uma conta com esse e-mail, enviamos um link…". Só falha de rede aparece como erro. | crm-ui: "esqueci minha senha: resposta neutra…"; E2E: "segurança" (pede link para e-mail inexistente e existente, confere que só o existente gerou link no emulador, troca a senha pelo código do link, a antiga deixa de funcionar e a nova entra) |
| **Verificação de e-mail** | Quem cria conta pelo convite recebe `sendEmailVerification`. Até confirmar, o CRM fica bloqueado **no servidor** (o `requireAuth` recusa toda rota com 403 `code: 'email_not_verified'` quando o token tem `email_verified` diferente de `true`, menos os uids de `EMAIL_VERIFICATION_EXEMPT_UIDS`) **e na tela** ("Confirme o seu e-mail", com "Reenviar e-mail" com espera de 60 s entre envios e "Já confirmei", que recarrega o usuário e renova o token). | núcleo: "e-mail não verificado: TODA rota recusa…; uid isento passa"; api: "e-mail verificado ao aceitar convite…"; crm-ui: "servidor responde email_not_verified…"; E2E: "equipe e convite" e, na universal, "primeiro admin" (cria conta, API responde 403, confirma pelo link do emulador, entra) |
| **Senha forte no cadastro** | Mínimo de 12 caracteres (máximo 128), recusa lista básica de senhas comuns (inclusive com números/símbolos no fim, como "Senha@123456!"), sequências e repetições ("123456789012", "abcabcabcabc") e senha que contém o e-mail. Mostra a força enquanto digita e pede a senha duas vezes. | crm-ui: "política de senha", "cadastro exige senha forte…"; E2E: "equipe e convite" (senha comum recusada, forte aceita) |
| **Login recente para ações sensíveis** | O **servidor** lê o `auth_time` do token e recusa com 403 `code: 'reauth_required'` se o login tiver mais de 10 min, em: apagar contato, exportar dados do contato, gerar convite, mudar papel, remover membro, alterar a marca (universal), criar empresa, sair de todos os aparelhos. A tela abre "Confirme a sua senha" (`reauthenticateWithCredential`), renova o token e repete a ação uma vez. `RECENT_LOGIN_MAX_AGE_SEC` só pode deixar o prazo **menor** (1 a 600 s); os testes E2E usam 25 s. | núcleo: "login recente (auth_time ≤ 10 min) obrigatório nas ações sensíveis…"; crm-ui: "403 reauth_required → pede a senha e repete UMA vez…", "ação sensível sem login recente…"; E2E: "segurança" (passado o prazo, exportar abre o pedido de senha; senha errada recusada; certa baixa o arquivo) |
| **Sessão encerrada por inatividade** | Padrão 8 h sem clique, tecla, rolagem ou toque (`VITE_IDLE_TIMEOUT_MINUTES`, 0 desliga). O último uso fica no `localStorage`, então vale entre abas e também ao reabrir o navegador no dia seguinte. A tela de entrada explica o motivo. | crm-ui: "inatividade…"; E2E: "segurança" (último uso há 9 h → ao voltar, sai e mostra o aviso) |
| **Sair de todos os aparelhos** | Menu da conta → "Sair de todos os aparelhos" → `POST /api/crm/session/revoke` (exige login recente, conferido no servidor) → `revokeRefreshTokens` no Firebase. Fica registrado na auditoria de cada empresa da pessoa ("Sessões"); a auditoria é gravada antes, e se falhar nada é revogado. | núcleo: "sair de todos os dispositivos: exige login recente…" (sem login recente → 403 `reauth_required` e nada revogado; com → 204 + linha de auditoria); crm-ui: "Sair de todos os aparelhos…"; E2E: "segurança" (outro navegador logado perde o acesso) |
| **Token sempre conferido com revogação** | `verifyIdToken(token, true)` (checkRevoked) nos dois servidores. | E2E: "segurança" (o outro aparelho é recusado logo depois da revogação) |
| **Limite de tentativas** | Em memória, por instância, com `Retry-After`: escritas 120/min por usuário; aceite de convite 10 por 15 min por usuário e 30 por IP; prévia do convite 60 por 15 min por usuário; rotas sensíveis 30 por 15 min por usuário (`rateLimit.sensitivePer15Min`). | núcleo: "limite próprio nas rotas sensíveis → 429…", "limite de tentativas na prévia do convite → 429", "limite em memória: janela fixa por chave…" |
| **Cabeçalhos de segurança na API** | `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, CSP `default-src 'none'; frame-ancestors 'none'`, COOP, CORP, `Permissions-Policy`, `Cache-Control: no-store`, HSTS em produção, sem `x-powered-by`, CORS só para a lista. | núcleo: "CORS só para origens da lista; preflight; cabeçalhos de segurança…" |
| **Cabeçalhos de segurança no site** | `apps/web/firebase.json` e `apps/crm-universal-web/firebase.json` (Firebase Hosting, **não publicados**): CSP estrita **sem `unsafe-inline`** (o script de tema saiu do HTML para `public/tema.js`), HSTS, `X-Frame-Options: DENY` + `frame-ancestors 'none'`, `Referrer-Policy`, `Permissions-Policy`, `nosniff`. Cache: `Cache-Control: no-cache` em tudo (inclusive as rotas reescritas para `index.html`, como `/login` e `/crm/...`, e `tema.js`), e `public, max-age=31536000, immutable` só em `/assets/**` (arquivos com hash no nome). Assim uma publicação nova vale na próxima visita, sem a pessoa ficar presa numa tela antiga. | conferido com o emulador do Hosting (comando na seção 3, passo 6): os cabeçalhos saem em todas as rotas e a página de entrada do build abre sem nenhuma violação de CSP |
| **Logs sem dados pessoais** | `logError` mascara e-mail, sequências de números (telefone, CPF) e tokens `Bearer` antes de gravar no log. | núcleo: "logs sem dados pessoais…" |
| **App Check (opcional, desligado)** | Servidor: `APP_CHECK_ENFORCE=true` exige `X-Firebase-AppCheck` válido em `/api` (401 `code: 'app_check_required'`). Tela: só liga com `VITE_APP_CHECK_SITE_KEY` (reCAPTCHA Enterprise); sem a chave, o módulo nem entra no pacote. | núcleo: "App Check (opcional)…"; crm-ui: o cabeçalho é enviado ("403 reauth_required…" confere o `X-Firebase-AppCheck`) |
| **Isolamento entre empresas** | Toda consulta escopada pela empresa no servidor; `X-Company-Id` de outra empresa → 403. | núcleo (vários); E2E: "isolamento" (a pessoa da empresa B não vê o contato da A nem pelo endereço direto, e a API recusa) |

### Dependências de produção (`npm audit --omit=dev`, 17/12/2026)

14 avisos (1 crítico, 4 altos, 9 moderados). Nenhum foi corrigido aqui porque corrigir exige instalar versões
novas (`npm audit fix`), e esta rodada não instala nada. O que cada um significa para o CRM:

| Pacote | Nível | Onde entra | Efeito no CRM |
|---|---|---|---|
| `websocket-driver` ≤ 0.8.2 | crítico | `firebase` (web) → `@firebase/database` | O CRM não usa o Realtime Database; o código nem entra no pacote do site (o Vite só inclui `app`, `auth` e, se ligado, `app-check`). Atualizar o `firebase` resolve. |
| `@grpc/grpc-js` ≤ 1.13.5 | alto | `firebase-admin` (servidor) e `@firebase/firestore` (web, não usado) | Servidor: os avisos são de servidor gRPC/certificado de cliente, que o CRM não usa. Atualizar `firebase-admin`/`firebase` resolve. |
| `@firebase/firestore`, `firestore-compat`, `firebase` | alto | web | Mesma origem do item acima; o site não usa o Firestore no navegador. |
| `csv-parse` < 7.0.2 | moderado | importação de CSV | O problema é com a opção `columns`, que o CRM não usa (lê linhas como listas). Corrigir mesmo assim, **à mão**: o `package.json` pede `csv-parse ^6.1.0`, e `npm audit fix` não sobe de 6.x para 7.x (é versão maior). Ver o passo abaixo. |
| `fast-xml-parser`, `gaxios`, `gcp-metadata`, `glob`, `google-gax`, `minimatch`, `rimraf`, `semver` | moderado | dependências internas do `firebase-admin` | Ferramentas internas do SDK; nenhuma recebe dado de usuário do CRM. |

**Antes de publicar** (com autorização para instalar):

1. `npm audit fix` (sem `--force`) — resolve o que cabe nas faixas de versão atuais (`firebase`, `firebase-admin`
   e dependências internas).
2. `csv-parse`: trocar a versão **à mão** no `package.json` que a declara (`packages/crm-core`, hoje `^6.1.0`)
   para a 7.x corrigida (7.0.3 ou mais nova), rodar `npm install` e depois os testes de importação
   (`packages/crm-core/src/import.test.ts` e `contrato-v12.test.ts`, que rodam em `npm run test:crm:privado`).
   Versão maior pode mudar comportamento: se algum teste de importação falhar, corrigir antes de seguir.
3. `npm run test:crm`, `npm run e2e:crm` e `npm run build:crm`, e conferir que `npm audit --omit=dev` ficou limpo.

Nada disso foi feito nesta rodada (não foi autorizado instalar pacotes).

## 2. Onde os CRMs vão ficar

Decisão do dono (17/12): por enquanto, **endereço grátis do Firebase Hosting**, sem domínio próprio.

| CRM | Projeto Firebase | Endereço (quando publicado) | API |
|---|---|---|---|
| **Privado** (GL12 Studios, GL12 Consulting, SurgiLar) | o projeto do GL12 Marketing Control | `https://<id-do-projeto-privado>.web.app/login` (o CRM fica em `/crm`) | mesmo endereço, `/api/**` repassado ao Cloud Run `gl12-crm-api` |
| **Universal** (CRMs de clientes) | **outro** projeto, só dele | `https://<id-do-projeto-universal>.web.app/entrar` | mesmo endereço, `/api/**` repassado ao Cloud Run `crm-universal-api` |

O Firebase também atende em `<id>.firebaseapp.com`. Hoje, sem publicação, os dois só rodam na máquina
local (privado em `http://127.0.0.1:5173/login`, universal em `http://127.0.0.1:5174/entrar`; veja o README).

## 3. Como publicar (o dono faz, com autorização; nada disso foi executado)

**Caminho atual (21/12/2026) — um comando, sem chave.** No Cloud Shell (https://shell.cloud.google.com, já logado na
conta Google do dono): clonar o repositório e rodar `bash deploy/publicar-crm.sh privado <id-do-projeto>` (ou
`universal <id-do-projeto-universal>`). O script confere o acesso e o faturamento (se o plano Blaze não estiver ativo,
para e explica; ele **nunca** ativa faturamento), mostra o resumo e só continua se o dono digitar `PUBLICAR`. Depois
faz sozinho os passos 1 a 7 abaixo: APIs, Firestore, login por e-mail/senha, conta de serviço própria da API (só
Firestore + Authentication, **sem chave**), regras e índices, imagem no Cloud Build (`deploy/crm-api.Dockerfile`),
Cloud Run e site no Hosting. No fim mostra os comandos do primeiro acesso (também sem chave, com
`FIREBASE_USE_ADC=1`). `DRY_RUN=1` mostra tudo sem executar. Os passos manuais abaixo continuam valendo como referência.

Pré-requisito: conta Google do dono com faturamento (o Cloud Run e o Secret Manager pedem o plano Blaze; o uso
de um CRM pequeno costuma ficar dentro da cota grátis, mas configure o alerta de orçamento do checklist).

1. **Projetos.** O privado usa o projeto do Marketing Control. Para o universal, criar **um projeto novo** no
   console do Firebase (ex.: `crm-universal-gl12`) — nunca o mesmo do privado. Em cada um: ativar
   Authentication (provedor e-mail/senha), Firestore (região `southamerica-east1`, São Paulo) e registrar um app
   Web (gera as variáveis `VITE_FIREBASE_*`, que não são segredo).
2. **Conta de serviço nova.** A chave atual está com os marcadores PEM corrompidos e não deve ser usada. Em cada
   projeto: Google Cloud → IAM → Contas de serviço → gerar **nova** chave JSON → guardar no **Secret Manager**
   (ex.: segredo `firebase-service-account`) → apagar o arquivo baixado do computador. Nunca colar a chave em
   chat, código ou documento.
3. **Regras e índices do Firestore** (de `packages/crm-core/firebase`):
   `firebase deploy --only firestore -c firebase.privado.json --project <id-privado>` e o mesmo com
   `firebase.universal.json` e `<id-universal>`.
4. **API no Cloud Run** (uma por projeto, região `southamerica-east1`, nomes `gl12-crm-api` e
   `crm-universal-api`, os mesmos de `firebase.json`). Variáveis: `NODE_ENV=production`, `TRUST_PROXY=2` (ver abaixo),
   `CORS_ORIGINS=https://<id>.web.app,https://<id>.firebaseapp.com`, `EMAIL_VERIFICATION_EXEMPT_UIDS` (só o uid do
   dono, se ele não confirmar o e-mail), `PLATFORM_ADMIN_UIDS` (universal), `FIREBASE_SERVICE_ACCOUNT` vindo do
   Secret Manager (`--set-secrets FIREBASE_SERVICE_ACCOUNT=firebase-service-account:latest`). **Pendente antes
   do primeiro deploy:** o servidor ainda roda com `tsx` e não há `Dockerfile`; empacotar e testar a imagem é o
   próximo passo técnico (precisa de autorização para publicar).

   **`TRUST_PROXY` (quantos proxies ficam na frente da API).** Ele define de onde o servidor tira o IP de quem
   acessa, usado no limite de tentativas por IP (aceite de convite). Número de 0 a 5; vazio = 0 (só para
   desenvolvimento). Cloud Run acessado direto: `1`. Pelo site (Firebase Hosting → `/api/**` → Cloud Run), que é
   o caminho do CRM: em geral `2`, por isso o padrão recomendado acima. **Confirme no primeiro deploy:**
   publique com `TRUST_PROXY_DEBUG=1`, abra o site uma vez pelo endereço `https://<id>.web.app` e procure no log
   do Cloud Run a linha `[TRUST_PROXY_DEBUG] X-Forwarded-For tem N endereço(s)…` (ela não mostra IP nenhum).
   Esse N é o número de saltos (o `req.ips` do Express tem esses mesmos N endereços quando o valor está certo):
   use `TRUST_PROXY=N` e apague `TRUST_PROXY_DEBUG`. Valor errado não derruba nada, mas faz o limite por IP
   contar o proxy (todos juntos) ou aceitar um IP forjado pelo navegador.
5. **Site.** Em cada app, preencher `.env.production.local` (fora do git) com `VITE_FIREBASE_*` do projeto
   certo, depois `npm run build:crm` na raiz.
6. **Conferir local antes de publicar** (sem publicar nada):
   `cd apps/web && ../api/node_modules/.bin/firebase emulators:exec --only hosting --project demo-gl12 "curl -sI http://127.0.0.1:5000/crm"` — devem aparecer `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options` etc.
7. **Publicar o site:** `cd apps/web && firebase deploy --only hosting --project <id-privado>` e
   `cd apps/crm-universal-web && firebase deploy --only hosting --project <id-universal>`.
8. **Primeiro acesso.** Privado: rodar o seed das 3 empresas no projeto real (`npm run seed:privado -- --projeto-real`, com autorização) e criar o usuário do dono. Universal: criar o usuário da plataforma e pôr o uid em `PLATFORM_ADMIN_UIDS`.

   **Atenção — usuário do dono no formato antigo.** O usuário real do dono, criado em 02/11 (ver
   `docs/PENDING_INFORMATION_CHECKLIST.md`), está no formato antigo e só tem acesso a `gl12-studios` e
   `surgilar`: sem ajuste, ele **não verá a GL12 Consulting** no CRM. Rode de novo o script (é seguro: não troca a
   senha nem recria a conta, só regrava o papel por empresa):
   `cd apps/api && npx tsx scripts/create-first-user.ts --email=<e-mail do dono> --role=admin --companies=gl12-studios,gl12-consulting,surgilar`
   (precisa de `FIREBASE_SERVICE_ACCOUNT` do projeto privado no ambiente, vindo do gerenciador de segredos). O
   script também imprime um link de redefinição de senha: se a senha atual já funciona, basta ignorar o link.
   Depois, entre no CRM e confira que aparecem as 3 empresas no seletor.
9. Fazer o checklist da seção 4 e, por fim, abrir `https://<id>.web.app` e testar entrada, "esqueci minha senha" e um convite com um e-mail de teste do próprio dono.

## 4. Checklist do dono no dia da publicação (console Firebase / Google Cloud)

Nada disto foi ligado por agente. Marque cada item nos **dois** projetos.

- [ ] **Proteção contra enumeração de e-mail** (Authentication → Configurações → Ações do usuário): ligada. Assim o próprio Firebase também não revela se um e-mail tem conta.
- [ ] **Política de senha** do Authentication (Identity Platform): mínimo 12 caracteres, valendo também para "esqueci minha senha" (a regra da tela vale só no cadastro).
- [ ] **MFA** (Identity Platform, segundo fator por SMS ou app): pelo menos para o dono e os administradores.
- [ ] **Domínios autorizados** (Authentication → Configurações): só `<id>.web.app`, `<id>.firebaseapp.com` e `localhost`; tirar qualquer outro.
- [ ] **Modelos de e-mail em pt-BR** (Authentication → Modelos): idioma português, nome do remetente ("GL12 Consulting CRM" / nome do CRM do cliente), assunto e texto da confirmação de e-mail e da nova senha revisados pelo dono.
- [ ] **Provedores**: só e-mail/senha ligado; cadastro público é permitido pelo Firebase, mas o CRM não dá acesso a ninguém sem convite.
- [ ] **App Check** (opcional): registrar o app com reCAPTCHA Enterprise, pôr a chave do site em `VITE_APP_CHECK_SITE_KEY`, publicar, acompanhar as métricas e só então `APP_CHECK_ENFORCE=true` na API.
- [ ] **Secret Manager**: conta de serviço nova (a antiga descartada), acesso só para a conta do Cloud Run.
- [ ] **Firestore**: regras e índices publicados (passo 3); **backups agendados** e **PITR** (recuperação até 7 dias) ligados.
- [ ] **Alertas de orçamento** (Faturamento → Orçamentos e alertas): por exemplo, aviso em R$ 50 e R$ 100 por mês.
- [ ] **Cloud Run**: mínimo de instâncias 0, máximo baixo (ex.: 3); só aceita tráfego do Hosting se possível.
- [ ] `npm audit --omit=dev` limpo depois da atualização das dependências (seção 1).
