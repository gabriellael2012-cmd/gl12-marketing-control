# CRM_SPEC.md — Módulo F: CRM

Status: **desenho aprovado (16/12/2026). Fases 1 e 2 implementadas em 17/12/2026; backend das fases 3–6 e da edição universal implementado e testado no emulador em 17/12/2026 (ver §14 e `docs/CRM_BACKEND.md`); telas com o agente FRONT.** Decisões do usuário em 16/12: o CRM nasce **interno** (GL12 Studios, GL12 Consulting, SurgiLar) e depois será adaptado como **produto da GL12 Consulting** para os clientes dela. Primeiro desenho, depois código.

Regras que valem aqui (de `CLAUDE.md` e `SECURITY_AND_APPROVAL_RULES.md`): nenhum lead/cliente fictício para "encher" o sistema; nenhuma mensagem automática; tudo escopado por empresa no backend; toda ação relevante gera auditoria.

## 1. Para que serve
Responder, por empresa e sem planilha solta: **quem é o contato, em que etapa está, quando foi o último contato, qual é o próximo passo e quem cuida disso.** É a mesma dor dos vídeos da Consulting ("venda se perde no esquecimento"): registrar cada contato, organizar o funil, receber o lembrete, tudo em um lugar.

## 2. Entidades (Firestore, todas com `companyId`)
| Coleção | O que guarda | Campos principais |
|---|---|---|
| `crm_contacts` | pessoa ou empresa | nome, telefone (WhatsApp), e-mail, @Instagram, empresa/cargo, cidade, origem (canal) e `contentSourceId` (vídeo/post de onde veio, opcional), etiquetas, `ownerId`, `consent` (consentimento de contato), criado/atualizado |
| `crm_deals` | oportunidade de venda ligada a um contato | `contactId`, `pipelineId`, `stageId`, título, **valor (opcional, informado por pessoa)**, produto/serviço de interesse, motivo de perda, data prevista, `ownerId` |
| `crm_pipelines` | funil, **configurável por empresa** | nome, lista ordenada de etapas (`stageId`, nome, tipo: aberta/ganha/perdida) |
| `crm_activities` | histórico: ligação, mensagem, reunião, nota, mudança de etapa | `contactId`/`dealId`, tipo, texto, quem, quando |
| `crm_content_sources` | catálogo de **origens de conteúdo** (vídeo/post/anúncio) por empresa | nome (ex.: "Seu Paulo", "Sites"), tipo, data de publicação, link opcional, ativo |
| `crm_tasks` | próximos passos e lembretes | `contactId`/`dealId`, título, vencimento, responsável, status (aberta/feita) |
| `crm_audit` | auditoria, só inserção | quem, quando, o quê, antes/depois |

Funis do CRM Privado: **aprovados pelo dono em 17/12/2026**, exatamente como escritos em `docs/crm-funis/`
(etapas, critério de entrada, dias parado por etapa, mensagens de lembrete e motivos de perda). Detalhes e
justificativas em cada arquivo:
- **GL12 Studios** (`docs/crm-funis/gl12-studios.md`): Novo contato → Em conversa → Briefing → Proposta enviada → Negociação → Aguardando início → Fechado / Perdido.
- **GL12 Consulting** (`docs/crm-funis/gl12-consulting.md`): Novo contato → Diagnóstico agendado → Diagnóstico feito → Proposta enviada → Negociação → Contrato enviado → Fechado / Perdido.
- **SurgiLar** (`docs/crm-funis/surgilar.md`): Novo contato → Em atendimento → Orçamento enviado → Fechando o pedido → Pedido confirmado → Entregue (ganho) / Perdido.

O seed grava esses funis com `suggested: false` e os motivos de perda nas configurações de cada empresa. Funil
que já existe não é sobrescrito; depois o dono edita no app. A regra "proposta sem retorno" reconhece as etapas
"Proposta enviada" e "Orçamento enviado" pelo nome. Funis antigos (sugestão anterior, provisória):
Studios Novo contato → Conversa iniciada → Proposta enviada → Negociação; Consulting … → Proposta; SurgiLar
… → Atendimento → Orçamento enviado → Negociação → Venda.

## 2.1 Origem por vídeo (incluído em 16/12)
- Cada contato pode ter, além do canal (Instagram, WhatsApp, indicação…), o **conteúdo de origem**: de qual vídeo/post ele veio, escolhido numa lista da empresa (`crm_content_sources`). Também pode ficar "não sei".
- Quem cadastra escolhe a origem na hora (ou a empresa define link/código por vídeo, ex.: "SITE" na palavra do CTA; a ligação automática com o formulário/WhatsApp é fase futura).
- **Só dado registrado:** o painel mostra "contatos por vídeo" e "negócios ganhos por vídeo" contando apenas o que foi informado. Sem origem = aparece como "sem origem". Nunca estimamos nem preenchemos.
- Valor ganho por vídeo só aparece se a pessoa informou o valor do negócio.

## 2.2 Próxima melhor ação (incluído em 16/12)
O sistema **sugere** o próximo passo de cada contato/negócio; um humano decide. Nada é enviado.
- **Versão 1, por regras simples e transparentes (sem IA, sem enviar dados para fora):** negócio parado há X dias na etapa (X configurável por etapa), tarefa atrasada, contato novo sem resposta, proposta enviada sem retorno. Cada sugestão mostra **o motivo** ("parado há 4 dias em Proposta enviada").
- Ações do humano: **aceitar** (cria a tarefa), **adiar** ou **dispensar** (com motivo opcional). Tudo vai para `crm_audit`.
- **Rascunho de mensagem:** modelo de texto da etapa preenchido com o nome do contato, para copiar ou abrir no WhatsApp com a mensagem pronta. Quem envia é sempre a pessoa.
- **Versão 2 (depois, só com sua autorização específica):** Claude API redige a sugestão olhando o histórico do contato. Isso envia dados do contato para fora, então exige aprovação sua, por empresa, e fica em modo `APROVAÇÃO`.
- Coleção nova: `crm_suggestions` (contato/negócio, regra que disparou, motivo, estado: pendente/aceita/adiada/dispensada, quem decidiu, quando), com `companyId`.

## 3. Telas
1. **Funil (kanban):** colunas = etapas; cartões arrastáveis; filtro por responsável, etiqueta e origem.
2. **Contato:** dados, linha do tempo de atividades, negócios e tarefas; botão "abrir no WhatsApp" (abre o app, **não envia nada sozinho**).
3. **Tarefas de hoje:** atrasadas e do dia, por responsável, mais o bloco **"Próximas melhores ações"** (sugestões com motivo; aceitar/adiar/dispensar). É aqui que o "lembrete" mora.
4. **Lista / busca:** todos os contatos, busca por nome/telefone/@, filtros e etiquetas.
5. **Importar planilha:** CSV com o mapeamento das colunas, prévia e detecção de duplicados (telefone/e-mail) antes de gravar.
6. **Painel simples:** contatos novos, **por vídeo de origem**, por etapa, negócios parados há X dias, tarefas atrasadas. **Só números reais do sistema**; vazio aparece como vazio.
7. **Configurações:** editar etapas do funil, etiquetas e origens da empresa.

## 4. Permissões (RBAC, checado no backend em cada rota)
- `admin`: tudo, nas empresas liberadas para ele (hoje: `gl12-studios` e `surgilar`; a Consulting entra quando for criada como empresa).
- `gestor`: tudo do CRM da empresa, menos apagar definitivamente e editar funis.
- `atendente`: contatos, negócios e tarefas dos quais é responsável ou que estejam sem dono; não vê valores se a empresa assim configurar. Vê as Configurações e a aba Equipe só para consulta (nome e papel dos colegas, sem e-mail; decisão de 18/12/2026, matriz em `docs/CRM_PRODUTO.md`).
- Nenhum usuário vê dados de outra empresa. O `companyId` vem sempre do usuário autenticado (middleware já existente), nunca de parâmetro do cliente. As regras do Firestore reforçam o mesmo isolamento.

## 5. API (`/api/crm`, Express)
`GET/POST /contacts`, `GET/PATCH /contacts/:id`, `POST /contacts/import` (prévia + confirmação), `GET/POST /deals`, `PATCH /deals/:id/stage`, `GET/POST /tasks`, `PATCH /tasks/:id`, `POST /activities`, `GET/PUT /pipelines`, `GET/POST /content-sources`, `GET /suggestions`, `PATCH /suggestions/:id` (aceitar/adiar/dispensar). Validação de entrada com esquema, erros sem detalhes internos, paginação. Toda escrita grava em `crm_audit`.

## 6. Privacidade (LGPD)
Guardamos só o necessário; campo de **origem** e de **consentimento** obrigatórios para contato comercial; exportar e **apagar um contato a pedido** (função de admin, com auditoria); sem dados sensíveis (saúde, documentos etc.); sem enviar dados do CRM para fora (nem para IA) sem autorização específica.

## 7. Integrações (todas fora da 1ª versão e só com autorização)
- **WhatsApp IA (módulo D):** quando existir, cria/atualiza contatos e sugere resposta **em modo APROVAÇÃO**; o CRM nunca dispara mensagem comercial sozinho.
- **Formulários dos sites da GL12:** receber lead pelo backend, com validação e proteção contra spam.
- **Meta/Instagram:** só leitura de origem, quando configurado.

## 8. Como virar produto da Consulting (white-label)
O núcleo não tem nada de marca fixo: funis, etapas, etiquetas, campos extras, cores e logo são **configuração por empresa**. Para um cliente (ex.: loja de material de construção), cria-se uma empresa nova com funil próprio (ex.: Pedido recebido → Separação → Conferência → Entrega), seguindo a regra de que especificidade de negócio é dado, não código. Pendente: **modelo de entrega e cobrança** (uma instalação por cliente ou multiempresa compartilhada) — decisão sua.

## 9. Fases (uma por vez, com teste e sua aprovação entre elas)
1. **Base (FEITA em 17/12 — aguardando sua aprovação para a fase 2):** esquema das coleções, regras do Firestore, permissões, auditoria, testes do isolamento entre empresas (rodando nos **emuladores do Firebase**, sem credencial real).
2. **Contatos (FEITA em 17/12 — aguardando sua aprovação para a fase 3):** cadastro, busca, etiquetas, histórico, **origem por vídeo**.
3. **Funil (backend FEITO em 17/12):** pipelines, mudança de etapa com auditoria (kanban: agente FRONT).
4. **Tarefas e lembretes (backend FEITO em 17/12):** escopos hoje/atrasadas, **próxima melhor ação (v1 por regras)**.
5. **Importar CSV (backend FEITO em 17/12)** com prévia e duplicados.
6. **Painel e configurações (backend FEITO em 17/12)**, equipe e convites, LGPD (exportar/apagar), auditoria.
7. Depois: integrações (D) e adaptação white-label.

Cada fase termina com testes automatizados, uma checagem manual e um resumo em português; só avanço quando você aprovar.

## 10. Reaproveitar ou criar do zero
Já baixei `atomic-crm` (licença MIT, permite reutilizar) e `twenty` (AGPL, exige abrir o código de qualquer versão modificada oferecida a terceiros, então **não** servem de base para um produto fechado). O plano é **criar sobre a nossa stack** (React + Express + Firestore), usando o atomic-crm só como **referência de telas e fluxo**, sem copiar código sem revisão de licença.

## 11. Pendente de confirmação (nada disso foi assumido)
- ~~Etapas reais dos funis de cada marca.~~ Aprovadas em 17/12/2026 (`docs/crm-funis/`).
- Campos obrigatórios do contato por marca (ex.: Consulting pede segmento e tamanho da empresa?).
- Quem usa o sistema (só você, ou equipe?) e os papéis de cada um.
- Origens de lead que vocês realmente têm (Instagram, WhatsApp, indicação, site…).
- Texto de consentimento para contato comercial.
- Lista inicial de vídeos/posts para `crm_content_sources` e prazos (X dias) por etapa para a próxima melhor ação.
- Autorização para a v2 da próxima melhor ação com IA (envia dados do contato à Claude API) — não assumida.
- Credenciais do Firebase para testar de verdade (só quando chegarmos nessa etapa; hoje usamos emulador).
- Modelo de entrega/cobrança para os clientes da Consulting.

## 12. Fase 1 — o que existe hoje (17/12/2026)
> Histórico. Ainda em 17/12 o código foi movido para `packages/crm-core` e os arquivos do Firebase para `packages/crm-core/firebase` (ver §14 e `docs/CRM_BACKEND.md`).

- Código em `apps/api/src/crm/`: `types.ts` (coleções, papéis, erro), `permissions.ts` (matriz de papéis e `resolveCompany`), `repo.ts` (repositório escopado por empresa; toda escrita grava `companyId` do usuário autenticado e uma linha em `crm_audit` no mesmo *batch*; documento de outra empresa responde 404).
- `apps/api/firestore.rules`: nega qualquer acesso direto de cliente (navegador/app) a todas as coleções; o CRM só é acessado pelo backend (Admin SDK). **Não foi publicado** (publicar exige sua autorização).
- `apps/api/firebase.json`: configuração do emulador. Sem credencial real.
- **Testes (17, todos passando):** `cd apps/api && npm test` (sobe o emulador do Firestore, roda os testes e desliga). Cobrem: companyId vem do usuário e não do cliente; empresa B não lê/edita/apaga dado da A; listagem só da própria empresa; papéis (atendente/gestor não apagam, só admin edita funis); coleções inválidas e `crm_audit` recusadas; auditoria com quem/quando/antes/depois; ação negada não deixa rastro; regras do Firestore negam anônimo e logado.
- Verificação extra: com a checagem de empresa desligada de propósito, o teste de isolamento falhou (os testes de fato pegam o erro).
- Nota técnica: o emulador exige Java; usamos `firebase-tools` 15 porque a 16 pede Java 25 e o ambiente tem Java 21.
- **Ainda não há rotas HTTP do CRM** (`/api/crm/...`): entram a partir da fase 2.

## 13. Fase 2 — contatos (17/12/2026)
**Rotas** (`/api/crm`, atrás do `requireAuth`; empresa vem do usuário, `X-Company-Id` só vale se for uma das empresas dele):
`GET/POST /contacts`, `GET/PATCH/DELETE /contacts/:id`, `GET/POST /contacts/:id/activities`, `GET/POST /content-sources`, `PATCH /content-sources/:id`.
- **Cadastro:** nome, **canal de origem** (instagram, whatsapp, indicacao, site, presencial, outro) e **consentimento** (`{given, text}`) são obrigatórios. Telefone BR recebe 55, @ do Instagram e e-mail são normalizados, etiquetas sem duplicar/acento.
- **Duplicados:** mesmo telefone, e-mail ou Instagram na mesma empresa → 409 com o id do existente.
- **Busca:** prefixo do nome (sem acento), telefone, e-mail, `@instagram`, etiqueta, dono, canal e origem por vídeo; paginação por cursor. `firestore.indexes.json` lista os índices (ainda não publicados).
- **Atendente:** só vê/edita contatos dele ou sem dono; não passa contato para outra pessoa.
- **Origem por vídeo:** catálogo `crm_content_sources` (admin/gestor editam); contato guarda `contentSourceId` (vazio = "não sei"); origem de outra empresa é recusada; filtro `?contentSourceId=`.
- **Histórico:** notas, ligações, mensagens e reuniões por contato, mais recente primeiro.
- **LGPD:** apagar contato é só admin, leva o histórico junto, e a auditoria **não guarda dados pessoais** (nome, telefone, e-mail, Instagram, cidade, texto das atividades ficam como "[dado pessoal]"); guarda quem/quando/qual id e campos não pessoais.
- **Testes:** `cd apps/api && npm test` → 27 passando (inclui os da fase 1). Erros plantados de propósito (atendente vendo tudo, auditoria com dado pessoal) foram detectados.
- **Limites conhecidos:** a busca por nome é por início do nome (o Firestore não busca "no meio"); a busca por texto livre mais ampla ficaria para depois. Nenhuma tela ainda (só API).

## 14. Fases 3–6 + edição universal — backend (17/12/2026)
Decisão do usuário em 17/12: dois CRMs (privado e universal) sobre o mesmo núcleo (`docs/CRM_PRODUTO.md`).
- **Código movido** de `apps/api/src/crm` para `packages/crm-core` (`createCrmRouter({ db, auth, edition })`).
  `apps/api` monta a edição `privado`; `apps/crm-universal-api` monta a `universal`. Tipos da API vêm de
  `@gl12/crm-contract` (mudanças só aditivas: `Pipeline.suggested?`, `Dashboard.valuesHidden?`, `TaskListQuery`).
- **Papéis por empresa** (`users/{uid}.companyRoles`), com compatibilidade com o formato antigo.
- **Rotas do contrato completas:** sessão, contatos (+ exportar/apagar LGPD, importação CSV), origens, funis,
  negócios, tarefas, próxima melhor ação, painel, configurações, equipe, convites, auditoria e (universal)
  criação de empresa com modelo de funil (`vendas`, `servicos`, `pedidos`, `vazio`).
- **Privado:** `npm run seed:privado` cria as 3 empresas e um funil SUGERIDO para cada (etapas da §2,
  `suggested: true`), sem nenhum contato/negócio. Marcas fixas: Studios `#2F6BFF`, Consulting `#E8322F`, SurgiLar `#B8892D`.
- **Firebase:** regras e índices únicos para as duas edições em `packages/crm-core/firebase` (projetos Firebase
  diferentes). Regras continuam negando todo acesso direto do cliente. **Nada publicado.**
- **Testes:** `cd apps/api && PATH=$PWD/node_modules/.bin:$PWD/../../node_modules/.bin:$PATH npm test` →
  74 passando (núcleo, servidor privado com token REAL do emulador de Auth, servidor universal, regras).
  Cada arquivo confere que as consultas feitas têm índice em `firestore.indexes.json`.
- **Decidido em 17/12/2026:** atendente vê o painel (só os próprios números e os sem dono); aceitar convite exige
  e-mail verificado para todos, menos os uids de `EMAIL_VERIFICATION_EXEMPT_UIDS` (o dono); funis da privada
  aprovados (`docs/crm-funis/`, aplicados no seed); "Universal" é a base para montar o CRM de cada cliente
  (`docs/PLAYBOOK_NOVO_CRM.md`, script `novo-cliente`).
- **Ainda pendente:** modelo de entrega/cobrança dos CRMs de clientes.

