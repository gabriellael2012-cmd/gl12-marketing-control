# CRM_SPEC.md — Módulo F: CRM

Status: **desenho para aprovação (16/12/2026). Nenhum código foi escrito.** Decisões do usuário em 16/12: o CRM nasce **interno** (GL12 Studios, GL12 Consulting, SurgiLar) e depois será adaptado como **produto da GL12 Consulting** para os clientes dela. Primeiro desenho, depois código.

Regras que valem aqui (de `CLAUDE.md` e `SECURITY_AND_APPROVAL_RULES.md`): nenhum lead/cliente fictício para "encher" o sistema; nenhuma mensagem automática; tudo escopado por empresa no backend; toda ação relevante gera auditoria.

## 1. Para que serve
Responder, por empresa e sem planilha solta: **quem é o contato, em que etapa está, quando foi o último contato, qual é o próximo passo e quem cuida disso.** É a mesma dor dos vídeos da Consulting ("venda se perde no esquecimento"): registrar cada contato, organizar o funil, receber o lembrete, tudo em um lugar.

## 2. Entidades (Firestore, todas com `companyId`)
| Coleção | O que guarda | Campos principais |
|---|---|---|
| `crm_contacts` | pessoa ou empresa | nome, telefone (WhatsApp), e-mail, @Instagram, empresa/cargo, cidade, origem, etiquetas, `ownerId`, `consent` (consentimento de contato), criado/atualizado |
| `crm_deals` | oportunidade de venda ligada a um contato | `contactId`, `pipelineId`, `stageId`, título, **valor (opcional, informado por pessoa)**, produto/serviço de interesse, motivo de perda, data prevista, `ownerId` |
| `crm_pipelines` | funil, **configurável por empresa** | nome, lista ordenada de etapas (`stageId`, nome, tipo: aberta/ganha/perdida) |
| `crm_activities` | histórico: ligação, mensagem, reunião, nota, mudança de etapa | `contactId`/`dealId`, tipo, texto, quem, quando |
| `crm_tasks` | próximos passos e lembretes | `contactId`/`dealId`, título, vencimento, responsável, status (aberta/feita) |
| `crm_audit` | auditoria, só inserção | quem, quando, o quê, antes/depois |

Funis iniciais **sugeridos** (editáveis, ainda a confirmar com o usuário — nada é fato do negócio):
- **GL12 Studios:** Novo contato → Conversa iniciada → Proposta enviada → Negociação → Fechado / Perdido.
- **GL12 Consulting:** Novo contato → Diagnóstico agendado → Diagnóstico feito → Proposta → Fechado / Perdido.
- **SurgiLar:** Novo contato → Atendimento → Orçamento enviado → Negociação → Venda / Perdido.

## 3. Telas
1. **Funil (kanban):** colunas = etapas; cartões arrastáveis; filtro por responsável, etiqueta e origem.
2. **Contato:** dados, linha do tempo de atividades, negócios e tarefas; botão "abrir no WhatsApp" (abre o app, **não envia nada sozinho**).
3. **Tarefas de hoje:** atrasadas e do dia, por responsável. É aqui que o "lembrete" mora.
4. **Lista / busca:** todos os contatos, busca por nome/telefone/@, filtros e etiquetas.
5. **Importar planilha:** CSV com o mapeamento das colunas, prévia e detecção de duplicados (telefone/e-mail) antes de gravar.
6. **Painel simples:** contatos novos, por etapa, negócios parados há X dias, tarefas atrasadas. **Só números reais do sistema**; vazio aparece como vazio.
7. **Configurações:** editar etapas do funil, etiquetas e origens da empresa.

## 4. Permissões (RBAC, checado no backend em cada rota)
- `admin`: tudo, nas empresas liberadas para ele (hoje: `gl12-studios` e `surgilar`; a Consulting entra quando for criada como empresa).
- `gestor`: tudo do CRM da empresa, menos apagar definitivamente e editar funis.
- `atendente`: contatos, negócios e tarefas dos quais é responsável ou que estejam sem dono; não vê valores se a empresa assim configurar.
- Nenhum usuário vê dados de outra empresa. O `companyId` vem sempre do usuário autenticado (middleware já existente), nunca de parâmetro do cliente. As regras do Firestore reforçam o mesmo isolamento.

## 5. API (`/api/crm`, Express)
`GET/POST /contacts`, `GET/PATCH /contacts/:id`, `POST /contacts/import` (prévia + confirmação), `GET/POST /deals`, `PATCH /deals/:id/stage`, `GET/POST /tasks`, `PATCH /tasks/:id`, `POST /activities`, `GET/PUT /pipelines`. Validação de entrada com esquema, erros sem detalhes internos, paginação. Toda escrita grava em `crm_audit`.

## 6. Privacidade (LGPD)
Guardamos só o necessário; campo de **origem** e de **consentimento** obrigatórios para contato comercial; exportar e **apagar um contato a pedido** (função de admin, com auditoria); sem dados sensíveis (saúde, documentos etc.); sem enviar dados do CRM para fora (nem para IA) sem autorização específica.

## 7. Integrações (todas fora da 1ª versão e só com autorização)
- **WhatsApp IA (módulo D):** quando existir, cria/atualiza contatos e sugere resposta **em modo APROVAÇÃO**; o CRM nunca dispara mensagem comercial sozinho.
- **Formulários dos sites da GL12:** receber lead pelo backend, com validação e proteção contra spam.
- **Meta/Instagram:** só leitura de origem, quando configurado.

## 8. Como virar produto da Consulting (white-label)
O núcleo não tem nada de marca fixo: funis, etapas, etiquetas, campos extras, cores e logo são **configuração por empresa**. Para um cliente (ex.: loja de material de construção), cria-se uma empresa nova com funil próprio (ex.: Pedido recebido → Separação → Conferência → Entrega), seguindo a regra de que especificidade de negócio é dado, não código. Pendente: **modelo de entrega e cobrança** (uma instalação por cliente ou multiempresa compartilhada) — decisão sua.

## 9. Fases (uma por vez, com teste e sua aprovação entre elas)
1. **Base:** esquema das coleções, regras do Firestore, permissões, auditoria, testes do isolamento entre empresas (rodando nos **emuladores do Firebase**, sem credencial real).
2. **Contatos:** cadastro, busca, etiquetas, histórico.
3. **Funil:** pipelines, kanban, mudança de etapa com auditoria.
4. **Tarefas e lembretes:** tela "hoje" e atrasadas.
5. **Importar CSV** com prévia e duplicados.
6. **Painel e configurações.**
7. Depois: integrações (D) e adaptação white-label.

Cada fase termina com testes automatizados, uma checagem manual e um resumo em português; só avanço quando você aprovar.

## 10. Reaproveitar ou criar do zero
Já baixei `atomic-crm` (licença MIT, permite reutilizar) e `twenty` (AGPL, exige abrir o código de qualquer versão modificada oferecida a terceiros, então **não** servem de base para um produto fechado). O plano é **criar sobre a nossa stack** (React + Express + Firestore), usando o atomic-crm só como **referência de telas e fluxo**, sem copiar código sem revisão de licença.

## 11. Pendente de confirmação (nada disso foi assumido)
- Etapas reais dos funis de cada marca.
- Campos obrigatórios do contato por marca (ex.: Consulting pede segmento e tamanho da empresa?).
- Quem usa o sistema (só você, ou equipe?) e os papéis de cada um.
- Origens de lead que vocês realmente têm (Instagram, WhatsApp, indicação, site…).
- Texto de consentimento para contato comercial.
- Credenciais do Firebase para testar de verdade (só quando chegarmos nessa etapa; hoje usamos emulador).
- Modelo de entrega/cobrança para os clientes da Consulting.
