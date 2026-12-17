# GL12 Marketing Control

Plataforma multiempresa de gestão e automação de marketing, conteúdo, vendas e atendimento. Primeiras empresas atendidas: GL12 Studios e SurgiLar.

Leia `CLAUDE.md` e a pasta `docs/` antes de mexer no projeto — eles guardam as regras, decisões e arquitetura combinadas até aqui.

## Estrutura

```
apps/
  web/                 — site do GL12 Marketing Control, com o CRM Privado em /crm (React + Vite)
  api/                 — servidor do Marketing Control + API do CRM Privado (Node + Express)
  crm-universal-web/   — site do CRM Universal (base dos CRMs de clientes)
  crm-universal-api/   — API do CRM Universal (outro projeto Firebase)
packages/
  crm-contract/        — tipos da API (contrato único entre servidor e tela)
  crm-core/            — regras, permissões, rotas e testes do CRM (servidor), arquivos do Firebase
  crm-ui/              — telas do CRM (as duas edições)
e2e/crm/               — testes ponta a ponta no navegador (as duas edições)
docs/                  — documentação persistente do projeto
```

## Os dois CRMs

**Arquitetura em 10 linhas**

1. Dois CRMs com o mesmo motor: **Privado** (GL12 Studios, GL12 Consulting, SurgiLar) e **Universal** (base dos CRMs de clientes).
2. O motor do servidor é `packages/crm-core`: rotas Express, permissões por papel (admin, gestor, atendente) e por empresa.
3. O motor da tela é `packages/crm-ui`: React, React Query, arrastar e soltar (dnd-kit) e Tailwind.
4. `packages/crm-contract` é o contrato entre os dois (tipos da API, com histórico de versões).
5. Cada edição só monta o motor com a sua configuração: `apps/api` + `apps/web` (privado), `apps/crm-universal-api` + `apps/crm-universal-web` (universal).
6. Login pelo Firebase Authentication; o servidor confere o token (com revogação), o e-mail confirmado e o papel na empresa em toda rota.
7. Dados no Firestore, sempre com `companyId`; o navegador não lê o banco direto (as regras negam tudo).
8. Cada edição usa **outro projeto Firebase**: os dados do privado e dos clientes nunca se misturam.
9. Nada sai sozinho: o CRM não envia e-mail nem mensagem; convites são links para copiar.
10. Segurança e publicação: `docs/CRM_SEGURANCA.md`. Produto: `docs/CRM_PRODUTO.md`. Servidor: `docs/CRM_BACKEND.md`.

**Onde vão ficar:** no endereço grátis do Firebase Hosting de cada projeto (`https://<id-do-projeto>.web.app`),
ainda **não publicados**. O passo a passo está em `docs/CRM_SEGURANCA.md`. Hoje rodam só na máquina local.

### Pré-requisitos

Node 22, Java 21 (emuladores do Firebase) e `npm install` na raiz (uma vez). O `firebase-tools` usado é o 15,
em `apps/api/node_modules/.bin` (o 16 exige Java 25). Tudo abaixo roda nos **emuladores** (projetos `demo-*`):
nenhuma credencial real, nenhum e-mail enviado.

### Desenvolvimento (emulador)

CRM Privado — dois terminais:

```bash
# 1) emuladores (Firestore 8080, Auth 9099) + seed das 3 empresas + API em 3001
cd apps/api && PATH=$PWD/node_modules/.bin:$PATH npm run dev:emulador
# 2) site em http://127.0.0.1:5173/login
cd apps/web && VITE_USE_EMULATORS=true npm run dev
# usuário de teste (com os emuladores no ar):
cd apps/api && FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 FIREBASE_PROJECT_ID=demo-gl12 \
  npm run emulador:usuario -- --email=dono@teste.invalid --senha=uma-senha-de-teste --papeis=gl12-studios:admin,gl12-consulting:admin,surgilar:admin
```

CRM Universal — dois terminais:

```bash
# 1) emuladores (Firestore 8180, Auth 9199) + API em 3002; o uid "plataforma-dev" pode criar empresas
cd apps/crm-universal-api && PATH=$PWD/../api/node_modules/.bin:$PATH PLATFORM_ADMIN_UIDS=plataforma-dev npm run dev:emulador
# 2) site em http://127.0.0.1:5174/entrar
cd apps/crm-universal-web && VITE_USE_EMULATORS=true VITE_AUTH_EMULATOR_URL=http://127.0.0.1:9199 npm run dev
# usuário da plataforma:
cd apps/crm-universal-api && FIRESTORE_EMULATOR_HOST=127.0.0.1:8180 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9199 FIREBASE_PROJECT_ID=demo-crm-universal \
  npm run emulador:usuario -- --uid=plataforma-dev --email=plataforma@teste.invalid --senha=uma-senha-de-teste
```

Para ver as duas pilhas prontas (emuladores + API + site) sem montar nada: `node e2e/crm/run.mjs --edicao=privado --manter`
(ou `--edicao=universal`); Ctrl+C derruba tudo.

### Testes (rodar da raiz)

| Comando | O que faz |
|---|---|
| `npm run test:crm` | tudo abaixo menos o E2E: telas (Vitest) + servidor privado e núcleo no emulador + servidor universal no emulador |
| `npm run test:crm:ui` / `test:crm:privado` / `test:crm:universal` | cada parte separada |
| `npm run e2e:crm` | ponta a ponta no navegador (Playwright), as duas edições: sobe emuladores, API e site, roda, derruba e confere que as portas ficaram livres (também em falha ou Ctrl+C). Capturas de tela de falha em `.e2e-saida/` |
| `npm run e2e:crm:privado` / `e2e:crm:universal` | uma edição só |
| `npm run typecheck:crm` · `npm run lint:crm` · `npm run build:crm` | tipos, oxlint e build dos dois sites |

O E2E usa as portas 8080/9099/4400/4500/3001/5173 (privado) e 8180/9199/4410/4510/3002/5174 (universal); se
alguma estiver ocupada, ele avisa e não inicia nada.

### Variáveis de ambiente (nomes; valores nunca no repositório)

Modelos comentados em `apps/*/.env.example`.

| Variável | Onde | Para quê |
|---|---|---|
| `VITE_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_STORAGE_BUCKET`, `_MESSAGING_SENDER_ID`, `_APP_ID` | sites | app Web do projeto Firebase (não são segredo) |
| `VITE_CRM_API_URL` | sites | endereço da API (padrão `/api/crm`, mesmo endereço do site) |
| `VITE_USE_EMULATORS`, `VITE_AUTH_EMULATOR_URL`, `CRM_API_PROXY_TARGET` | sites (dev) | emulador do Auth e para onde o Vite repassa `/api` |
| `VITE_IDLE_TIMEOUT_MINUTES` | sites | sessão encerrada após N minutos sem uso (padrão 480) |
| `VITE_APP_CHECK_SITE_KEY` | sites | App Check (opcional; vazio = desligado) |
| `PORT`, `NODE_ENV`, `CORS_ORIGINS`, `TRUST_PROXY` | APIs | servidor HTTP |
| `FIREBASE_SERVICE_ACCOUNT` | APIs | **segredo** — só no Secret Manager |
| `EMAIL_VERIFICATION_EXEMPT_UIDS` | APIs | uids isentos de e-mail confirmado (só o dono) |
| `PLATFORM_ADMIN_UIDS` | API universal | quem pode criar empresas |
| `RECENT_LOGIN_MAX_AGE_SEC` | APIs | login recente das ações sensíveis (1–600 s; padrão 600) |
| `APP_CHECK_ENFORCE` | APIs | `true` exige App Check (padrão desligado) |
| `FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST`, `FIREBASE_PROJECT_ID` (`demo-*`) | APIs (dev) | modo emulador |
