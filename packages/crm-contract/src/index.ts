/**
 * Contrato da API do CRM — fonte única de verdade dos formatos trocados entre o backend
 * (@gl12/crm-core) e a interface (@gl12/crm-ui). Vale para as duas edições:
 *   - "privado":   CRM interno do dono da GL12 (GL12 Studios, GL12 Consulting, SurgiLar).
 *   - "universal": CRM white-label, multiempresa, para os clientes da GL12 Consulting.
 *
 * Regras gerais (ver docs/CRM_PRODUTO.md):
 *   - Base: /api/crm. Autenticação: header `Authorization: Bearer <Firebase ID token>`.
 *   - Empresa: header opcional `X-Company-Id`; só vale se for uma das empresas do usuário.
 *   - Erros: status HTTP + corpo `ApiError`. Nunca expõe detalhes internos.
 *   - Datas: string ISO 8601 (UTC). Dinheiro: inteiro em CENTAVOS (`valueCents`) + `currency`.
 *   - Listas: `{ items, next }` — `next` é o cursor da próxima página (ou null).
 *   - Nada de dado inventado: campos desconhecidos ficam ausentes/vazios.
 *
 * Mudanças neste arquivo: só ADITIVAS (novos campos opcionais / novos tipos), e anotadas
 * no changelog no fim do arquivo.
 */

/* ============================== básicos ============================== */

export type ISODate = string
export type Id = string
export type Edition = 'privado' | 'universal'
export type Role = 'admin' | 'gestor' | 'atendente'
export const ROLES: readonly Role[] = ['admin', 'gestor', 'atendente']

export type ApiError = {
  error: string
  /** 409 de duplicado: id do registro que já existe. */
  duplicateOf?: Id
  /** 400 de validação: mensagens por campo, quando houver. */
  fields?: Record<string, string>
  /**
   * v1.3 — motivo de máquina, para o front reagir sem comparar texto:
   *   'email_not_verified' (403) — e-mail da conta ainda não confirmado; vale para TODA rota autenticada;
   *   'reauth_required'   (403) — ação sensível exige login recente (≤ 10 min); confirme a senha e repita;
   *   'app_check_required' (401) — App Check ligado no servidor e o pedido veio sem token válido.
   */
  code?: ApiErrorCode
}
/** v1.3 */
export type ApiErrorCode = 'email_not_verified' | 'reauth_required' | 'app_check_required'

export type Page<T> = { items: T[]; next: string | null }

/** Campos que o servidor sempre controla (o cliente nunca envia). */
export type ServerFields = {
  id: Id
  companyId: Id
  createdAt: ISODate
  updatedAt: ISODate
  createdBy: string
}

/* ============================== sessão ============================== */

export type Branding = {
  /** Nome exibido (ex.: "SurgiLar"). */
  displayName: string
  /** Cor principal em hex (#RRGGBB). */
  primaryColor: string
  /** URL https de logo (opcional). Na edição privada vem do código; na universal, o admin configura. */
  logoUrl?: string
}

export type CompanySummary = {
  id: Id
  name: string
  role: Role
  branding: Branding
}

/** GET /api/crm/session — quem sou eu, edição e empresas a que tenho acesso. */
export type SessionResponse = {
  edition: Edition
  user: { uid: string; email: string | null; displayName: string | null }
  companies: CompanySummary[]
  /** Só na edição universal: usuário é administrador da plataforma (cria empresas). */
  isPlatformAdmin?: boolean
}

/* ============================== contatos ============================== */

export const CHANNELS = ['instagram', 'whatsapp', 'indicacao', 'site', 'presencial', 'outro'] as const
export type Channel = (typeof CHANNELS)[number]
export const CHANNEL_LABELS: Record<Channel, string> = {
  instagram: 'Instagram',
  whatsapp: 'WhatsApp',
  indicacao: 'Indicação',
  site: 'Site',
  presencial: 'Presencial',
  outro: 'Outro',
}

export type Consent = { given: boolean; text: string; at: ISODate; recordedBy: string }

export type Contact = ServerFields & {
  name: string
  /** Só dígitos, com DDI (ex.: 5511912345678) ou "" */
  phone: string
  email: string
  /** sem @, minúsculo, ou "" */
  instagram: string
  companyName?: string
  jobTitle?: string
  city?: string
  channel: Channel
  /** id em crm_content_sources ou "" (= "não sei") */
  contentSourceId: string
  tags: string[]
  /** uid do responsável ou "" (= sem dono) */
  ownerId: string
  consent: Consent
}

/** POST /contacts (obrigatórios: name, channel, consent). PATCH /contacts/:id aceita qualquer subconjunto. */
export type ContactInput = {
  name: string
  phone?: string
  email?: string
  instagram?: string
  companyName?: string
  jobTitle?: string
  city?: string
  channel: Channel
  contentSourceId?: string
  tags?: string[]
  ownerId?: string
  consent: { given: boolean; text: string }
}
export type ContactPatch = Partial<ContactInput>

/** GET /contacts — filtros (query string). `q`: nome (prefixo, sem acento), telefone, e-mail ou @instagram. */
export type ContactListQuery = {
  q?: string
  tag?: string
  ownerId?: string
  channel?: Channel
  contentSourceId?: string
  limit?: number
  after?: string
}

export const ACTIVITY_TYPES = ['nota', 'ligacao', 'mensagem', 'reuniao', 'etapa', 'tarefa'] as const
export type ActivityType = (typeof ACTIVITY_TYPES)[number]
/** Tipos que o usuário cria à mão; 'etapa' e 'tarefa' são gerados pelo sistema. */
export const MANUAL_ACTIVITY_TYPES = ['nota', 'ligacao', 'mensagem', 'reuniao'] as const
export type Activity = ServerFields & {
  contactId: Id
  dealId?: Id
  type: ActivityType
  text: string
}
export type ActivityInput = { type: (typeof MANUAL_ACTIVITY_TYPES)[number]; text: string; dealId?: Id }

/** GET /contacts/:id/export — portabilidade (LGPD): o contato e todo o histórico dele. */
export type ContactExport = { contact: Contact; activities: Activity[]; deals: Deal[]; tasks: Task[]; exportedAt: ISODate }

/* ============================== origem por vídeo ============================== */

export const CONTENT_KINDS = ['video', 'post', 'anuncio', 'outro'] as const
export type ContentKind = (typeof CONTENT_KINDS)[number]
export type ContentSource = ServerFields & {
  name: string
  kind: ContentKind
  /** AAAA-MM-DD */
  publishedAt?: string
  url?: string
  active: boolean
}
export type ContentSourceInput = { name: string; kind: ContentKind; publishedAt?: string; url?: string; active?: boolean }

/* ============================== funil ============================== */

export type StageKind = 'open' | 'won' | 'lost'
export type Stage = {
  id: Id
  name: string
  kind: StageKind
  /** Dias parado nesta etapa até virar sugestão de "próxima melhor ação". Padrão do servidor: 3. */
  staleDays?: number
  /** Modelo de mensagem sugerida nesta etapa. Variáveis: {nome}, {empresa}, {responsavel}. */
  messageTemplate?: string
}
export type Pipeline = ServerFields & {
  name: string
  /** Ordem = ordem das colunas. Precisa ter ao menos 1 'open', 1 'won' e 1 'lost'. */
  stages: Stage[]
  isDefault: boolean
  /** true = funil criado automaticamente como SUGESTÃO (seed da privada / modelo da universal); vira false ao ser editado. */
  suggested?: boolean
}
/** POST /pipelines e PUT /pipelines/:id (só admin). Etapa removida que ainda tem negócios → 409. */
export type PipelineInput = { name: string; stages: Array<Omit<Stage, 'id'> & { id?: Id }>; isDefault?: boolean }

export type DealStatus = 'open' | 'won' | 'lost'
export type Deal = ServerFields & {
  contactId: Id
  pipelineId: Id
  stageId: Id
  /** espelha o kind da etapa atual */
  status: DealStatus
  title: string
  /** centavos; ausente = não informado. Pode vir omitido para atendente se a empresa esconder valores. */
  valueCents?: number
  currency: 'BRL'
  productInterest?: string
  /** AAAA-MM-DD */
  expectedCloseDate?: string
  lostReason?: string
  ownerId: string
  /** quando entrou na etapa atual (base do "parado há X dias") */
  stageEnteredAt: ISODate
  /** desnormalizado para o kanban (nome do contato) */
  contactName: string
}
export type DealInput = {
  contactId: Id
  pipelineId: Id
  /** padrão: primeira etapa 'open' */
  stageId?: Id
  title: string
  valueCents?: number
  productInterest?: string
  expectedCloseDate?: string
  ownerId?: string
}
/**
 * PATCH /deals/:id. `valueCents: null` APAGA o valor informado (o negócio volta a "valor não informado");
 * `expectedCloseDate: ''` apaga a data prevista. Atendente com valores ocultos não pode enviar `valueCents` (nem null) → 403.
 */
export type DealPatch = Partial<Omit<DealInput, 'contactId' | 'pipelineId' | 'stageId' | 'valueCents'>> & { valueCents?: number | null }
/** PATCH /deals/:id/stage — lostReason obrigatório ao ir para etapa 'lost'. Gera atividade 'etapa' + auditoria. */
export type DealStageChange = { stageId: Id; lostReason?: string }
export type DealListQuery = { pipelineId?: Id; stageId?: Id; status?: DealStatus; ownerId?: string; contactId?: Id; limit?: number; after?: string }

/* ============================== tarefas ============================== */

export type TaskStatus = 'open' | 'done'
export type Task = ServerFields & {
  title: string
  dueAt: ISODate
  status: TaskStatus
  doneAt?: ISODate
  ownerId: string
  contactId?: Id
  dealId?: Id
  /** se nasceu de uma sugestão aceita */
  suggestionKey?: string
}
export type TaskInput = { title: string; dueAt: ISODate; ownerId?: string; contactId?: Id; dealId?: Id }
export type TaskPatch = Partial<TaskInput> & { status?: TaskStatus }
/** GET /tasks?scope=… — 'today' = vence hoje (fuso America/Sao_Paulo); 'overdue' = abertas vencidas. */
export type TaskScope = 'today' | 'overdue' | 'upcoming' | 'done' | 'all'
/**
 * GET /tasks — filtros (query string). Escopos não se sobrepõem: 'overdue' = abertas com vencimento antes de agora;
 * 'today' = abertas que ainda vencem hoje; 'upcoming' = abertas de amanhã em diante; 'done' = concluídas; 'all' = todas.
 * `contactId`/`dealId`: tarefas de um contato/negócio (tela do contato).
 */
export type TaskListQuery = { scope?: TaskScope; ownerId?: string; contactId?: Id; dealId?: Id }

/* ============================== próxima melhor ação ============================== */

export type SuggestionRule = 'deal_stale' | 'task_overdue' | 'contact_no_activity' | 'proposal_no_reply'
export type Suggestion = {
  /** estável: regra + alvo (ex.: "deal_stale:abc123:stage1") — a mesma situação gera a mesma chave */
  key: string
  rule: SuggestionRule
  /** explicação legível, ex.: "Parado há 4 dias em Proposta enviada" */
  reason: string
  /** ação sugerida, ex.: "Mandar um lembrete da proposta" */
  action: string
  contactId?: Id
  contactName?: string
  dealId?: Id
  taskId?: Id
  /** rascunho de mensagem montado do modelo da etapa (para copiar / abrir no WhatsApp). Nunca é enviado pelo sistema. */
  messageDraft?: string
  /** link wa.me com o rascunho, quando o contato tem telefone. Só abre o app; quem envia é a pessoa. */
  whatsappUrl?: string
  priority: 1 | 2 | 3
  createdFor: ISODate
}
/** PATCH /suggestions/:key — aceitar cria tarefa; adiar some até `until`; dispensar some de vez para aquela situação. */
export type SuggestionDecision =
  | { action: 'accept'; taskTitle?: string; dueAt?: ISODate }
  | { action: 'snooze'; until: ISODate }
  | { action: 'dismiss'; reason?: string }

/* ============================== importação CSV ============================== */

/** POST /contacts/import/preview — `csv` até 2 MB; `mapping` coluna do CSV → campo do contato. */
export type ImportPreviewRequest = {
  csv: string
  mapping: Partial<Record<'name' | 'phone' | 'email' | 'instagram' | 'companyName' | 'jobTitle' | 'city' | 'tags', string>>
  defaults: { channel: Channel; consentText: string; consentGiven: boolean; contentSourceId?: string; ownerId?: string }
}
/**
 * Situação de uma linha na prévia:
 *   - 'valid'     — sem erro e sem duplicado: será gravada.
 *   - 'duplicate' — sem erro de validação, mas o telefone/e-mail/Instagram já existe no CRM (`duplicateOf.contactId`)
 *                   ou repete outra linha do arquivo (`duplicateOf.row`, a primeira ocorrência). NUNCA é gravada:
 *                   no commit, com `skipDuplicates: true` conta em `skipped`; com `false`, volta em `errors`.
 *   - 'invalid'   — tem erro de validação (`errors`); não é gravada.
 */
export type ImportRowStatus = 'valid' | 'duplicate' | 'invalid'
export type ImportRowResult = {
  row: number
  /**
   * true = a linha NÃO tem erro de validação. Atenção: um duplicado também vem com `ok: true` (o dado está certo,
   * só já existe). Para saber se a linha entra, use `status` (ou `ok && !duplicateOf`).
   */
  ok: boolean
  errors: string[]
  /** duplicado de contato existente (id) ou de outra linha do arquivo (row) */
  duplicateOf?: { contactId?: Id; row?: number }
  data?: ContactInput
  /** v1.2 — situação explícita da linha (o servidor sempre envia; opcional só por compatibilidade). */
  status?: ImportRowStatus
}
export type ImportPreviewResponse = { columns: string[]; rows: ImportRowResult[]; validCount: number; invalidCount: number; duplicateCount: number }
/** POST /contacts/import/commit — reenvia as linhas válidas (o servidor valida de novo). Máx. 2000 por vez. */
export type ImportCommitRequest = { rows: ContactInput[]; skipDuplicates: boolean }
export type ImportCommitResponse = { created: number; skipped: number; errors: Array<{ index: number; error: string }> }

/* ============================== painel ============================== */

/** GET /dashboard — só números reais do sistema; sem dado = 0 / lista vazia. */
export type Dashboard = {
  contacts: { total: number; last7d: number; last30d: number }
  dealsByStage: Array<{ pipelineId: Id; stageId: Id; stageName: string; kind: StageKind; count: number; valueCents: number }>
  staleDeals: number
  tasks: { overdue: number; today: number }
  /** contatos e negócios ganhos por origem de conteúdo ("" = sem origem) */
  bySource: Array<{ contentSourceId: string; name: string; contacts: number; wonDeals: number; wonValueCents: number }>
  byChannel: Array<{ channel: Channel; contacts: number }>
  generatedAt: ISODate
  /** true quando os valores estão ocultos para quem pediu (atendente + empresa esconde valores): os campos *ValueCents/valueCents vêm 0. */
  valuesHidden?: boolean
}

/* ============================== configurações e equipe ============================== */

export type CompanySettings = {
  tags: string[]
  lostReasons: string[]
  /** atendente não vê valores dos negócios */
  hideValuesFromAtendente: boolean
  /** padrão de "parado há X dias" quando a etapa não define */
  defaultStaleDays: number
  /** universal: o admin da empresa edita; privado: fixo no código (somente leitura) */
  branding: Branding
}
export type CompanySettingsPatch = Partial<CompanySettings>

export type Member = { uid: string; email: string | null; displayName: string | null; role: Role; joinedAt?: ISODate }
/**
 * v1.4 — o que o ATENDENTE recebe em GET /members: só uid e nome (sem e-mail nem papel).
 * v1.5 — `emailHint` (ex.: "m•••@dominio.com") só quando a pessoa não tem nome cadastrado (contas antigas).
 * v1.6 — `role`: o atendente passa a ver o papel de cada colega (aba Equipe em modo leitura). Continua sem e-mail.
 */
export type MemberSummary = { uid: string; displayName: string | null; emailHint?: string; role?: Role }
/** v1.4 — item de GET /members: Member completo para admin/gestor; MemberSummary (sem os demais campos) para atendente. */
export type MemberListItem = MemberSummary & Partial<Omit<Member, 'uid' | 'displayName'>>
/** POST /members/invite — gera um código/link de convite para COPIAR (o sistema não envia e-mail). Válido 7 dias. */
export type InviteInput = { email: string; role: Role }
export type Invite = ServerFields & { email: string; role: Role; code: string; expiresAt: ISODate; acceptedBy?: string; acceptedAt?: ISODate; revoked?: boolean }
/** v1.5 — corpo de POST /invites/:code/accept: o nome da pessoa (vira o displayName no Auth e na equipe). */
export type InviteAcceptInput = { displayName?: string }
export const DISPLAY_NAME_MIN = 2
export const DISPLAY_NAME_MAX = 80
/** v1.5 — "Seu nome": espaços normalizados. Use junto com displayNameProblem. */
export const normalizeDisplayName = (raw: string) => raw.normalize('NFC').replace(/\s+/g, ' ').trim()
/** v1.5 — validação do nome (tela e servidor): devolve a mensagem do problema ou null se estiver ok. */
export function displayNameProblem(raw: string): string | null {
  const name = normalizeDisplayName(raw)
  if (!name) return 'Informe o seu nome.'
  if (name.length < DISPLAY_NAME_MIN || name.length > DISPLAY_NAME_MAX) return `O nome deve ter de ${DISPLAY_NAME_MIN} a ${DISPLAY_NAME_MAX} caracteres.`
  if (!/\p{L}/u.test(name)) return 'O nome precisa ter letras.'
  if (/[@<>\p{Cc}]/u.test(name)) return 'Use só o seu nome (sem e-mail ou símbolos como @, < e >).'
  return null
}
/** POST /invites/:code/accept — usuário logado com o MESMO e-mail do convite entra na empresa. */
export type InviteAcceptResponse = { companyId: Id; role: Role }

/** v1.2 — situação de um convite. */
export type InviteStatus = 'pending' | 'expired' | 'revoked' | 'accepted'
/**
 * v1.2 — o que ainda impede o usuário LOGADO de aceitar um convite pendente:
 *   'other_email' (logado com outro e-mail), 'email_not_verified' (e-mail ainda não confirmado),
 *   'already_member' (já faz parte da empresa).
 * v1.3: 'email_not_verified' não aparece mais na prática — o servidor recusa antes (403 code 'email_not_verified'
 *   em toda rota). Continua no tipo só por compatibilidade.
 */
export type InviteBlocker = 'other_email' | 'email_not_verified' | 'already_member'
/**
 * v1.2 — GET /invites/:code: prévia do convite para a tela de aceitar (qualquer usuário logado; não exige empresa).
 * Não revela o e-mail completo nem o código; código inexistente → 404.
 */
export type InvitePreview = {
  /** id da empresa (o mesmo que o aceite devolve); a interface usa para achar a marca da edição privada */
  companyId: Id
  companyName: string
  /** nome de exibição, cor e logo da empresa (privado: do código; universal: das configurações da empresa) */
  branding: Branding
  role: Role
  expiresAt: ISODate
  /** e-mail convidado mascarado, ex.: "m•••@empresa.com.br" */
  emailHint: string
  status: InviteStatus
  /** só quando `status === 'pending'` e o usuário logado ainda não pode aceitar */
  blocker?: InviteBlocker
}

/** Edição universal — POST /platform/companies (só administrador da plataforma). */
export type CompanyCreateInput = { name: string; branding?: Partial<Branding>; firstAdminEmail: string; pipelineTemplate: 'vendas' | 'servicos' | 'pedidos' | 'vazio' }
export type CompanyCreateResponse = { companyId: Id; invite: Invite }
/** v1.2 — item de GET /platform/companies (universal; só admin da plataforma). Sem dados de contatos/negócios. */
export type PlatformCompany = {
  id: Id
  name: string
  branding: Branding
  createdAt: ISODate
  /** pessoas com acesso (qualquer papel) */
  memberCount: number
  /** convites ainda válidos (não aceitos, não revogados, não expirados) */
  pendingInvites: number
}

/* ============================== auditoria ============================== */

export type AuditEntry = {
  id: Id
  companyId: Id
  actorUid: string
  action: 'create' | 'update' | 'delete'
  collection: string
  docId: Id
  /** dados pessoais aparecem como "[dado pessoal]" */
  before: Record<string, unknown> | null
  after: Record<string, unknown> | null
  at: ISODate
}

/* ============================== mapa de rotas ============================== */
/*
  GET    /session                         → SessionResponse
  POST   /session/revoke                  → 204 (v1.3; encerra as sessões do próprio usuário em todos os aparelhos; login recente)

  v1.3 — regras gerais: toda rota autenticada exige e-mail confirmado (403 code 'email_not_verified', menos os uids
  isentos); as rotas marcadas "login recente" exigem token com auth_time de até 10 min (403 code 'reauth_required'):
  DELETE /contacts/:id, GET /contacts/:id/export, PATCH e DELETE /members/:uid, PATCH /settings com branding (universal),
  POST /platform/companies, POST /session/revoke e (v1.4) POST /members/invite. Essas rotas também têm limite próprio de tentativas (429).
  GET    /contacts                        → Page<Contact>              (ContactListQuery)
  POST   /contacts                        → 201 Contact | 409 ApiError{duplicateOf}
  GET    /contacts/:id                    → Contact
  PATCH  /contacts/:id                    → Contact
  DELETE /contacts/:id                    → 204 (admin; apaga histórico, negócios e tarefas do contato)
  GET    /contacts/:id/export             → ContactExport (admin/gestor)
  GET    /contacts/:id/activities         → { items: Activity[] }
  POST   /contacts/:id/activities         → 201 Activity
  POST   /contacts/import/preview         → ImportPreviewResponse (admin/gestor)
  POST   /contacts/import/commit          → ImportCommitResponse (admin/gestor)
  GET    /content-sources                 → { items: ContentSource[] }
  POST   /content-sources                 → 201 ContentSource (admin/gestor)
  PATCH  /content-sources/:id             → ContentSource (admin/gestor)
  GET    /pipelines                       → { items: Pipeline[] }
  POST   /pipelines                       → 201 Pipeline (admin)
  PUT    /pipelines/:id                   → Pipeline (admin)
  GET    /deals                           → Page<Deal>                 (DealListQuery)
  POST   /deals                           → 201 Deal
  GET    /deals/:id                       → Deal
  PATCH  /deals/:id                       → Deal
  PATCH  /deals/:id/stage                 → Deal
  DELETE /deals/:id                       → 204 (admin)
  GET    /tasks?scope=&ownerId=           → { items: Task[] }
  POST   /tasks                           → 201 Task
  PATCH  /tasks/:id                       → Task
  DELETE /tasks/:id                       → 204 (admin/gestor ou dono)
  GET    /suggestions                     → { items: Suggestion[] }
  PATCH  /suggestions/:key                → { ok: true; task?: Task }
  GET    /dashboard                       → Dashboard
  GET    /settings                        → CompanySettings
  PATCH  /settings                        → CompanySettings (admin)
  GET    /members                         → { items: MemberListItem[] } (admin/gestor: Member; atendente: uid + nome + v1.6 papel, sem e-mail)
  PATCH  /members/:uid                    → Member (admin; não pode rebaixar o último admin)
  DELETE /members/:uid                    → 204 (admin; não pode remover o último admin)
  GET    /invites                         → { items: Invite[] } (admin)
  POST   /members/invite                  → 201 Invite (admin; v1.4 login recente)
  DELETE /invites/:id                     → 204 (admin; revoga)
  GET    /invites/:code                   → InvitePreview (v1.2; qualquer usuário logado; não exige empresa)
  POST   /invites/:code/accept            → InviteAcceptResponse (qualquer usuário logado; não exige empresa; v1.5 corpo InviteAcceptInput)
  GET    /audit?after=                    → Page<AuditEntry> (admin)
  GET    /platform/companies              → { items: PlatformCompany[] } (v1.2; universal; admin da plataforma; mais recentes primeiro)
  POST   /platform/companies              → 201 CompanyCreateResponse (universal; admin da plataforma)
*/

/* ============================== changelog ============================== */
// 2026-12-17  v1 — contrato inicial (fases 1–2 já implementadas + fases 3–6 e edição universal).
// 2026-12-17  v1.1 (agente BACK, só aditivo) — Pipeline.suggested?; Dashboard.valuesHidden?; tipo TaskListQuery
//             (GET /tasks aceita contactId/dealId e documenta os escopos sem sobreposição).
// 2026-12-17  v1.2 (finalização, só aditivo) — GET /invites/:code → InvitePreview (+ InviteStatus, InviteBlocker);
//             GET /platform/companies → PlatformCompany[]; DealPatch.valueCents aceita null (apaga o valor);
//             ImportRowResult.status? (+ ImportRowStatus) e documentação de `ok` para duplicados.
// 2026-12-17  v1.3 (segurança, só aditivo) — ApiError.code? (+ ApiErrorCode: email_not_verified, reauth_required,
//             app_check_required); POST /session/revoke → 204; regras de e-mail confirmado e login recente
//             documentadas no mapa de rotas; InviteBlocker 'email_not_verified' fica só por compatibilidade.
// 2026-12-17  v1.4 (revisão) — POST /members/invite exige login recente; POST /session/revoke passa a exigir de fato
//             (já estava documentado) e gera auditoria (collection 'crm_sessions'); GET /members devolve
//             MemberListItem (atendente: só uid + nome, sem e-mail); + tipos MemberSummary e MemberListItem.
// 2026-12-17  v1.5 (revisão, só aditivo) — POST /invites/:code/accept aceita { displayName } (InviteAcceptInput;
//             validado por displayNameProblem; grava o nome na equipe e no Auth); MemberSummary.emailHint? para o
//             atendente quando o colega não tem nome (e-mail mascarado, nunca o e-mail inteiro).
// 2026-12-18  v1.6 (só aditivo) — MemberSummary.role?: o atendente recebe o papel de cada colega em GET /members
//             (aba Equipe em modo leitura). Continua sem e-mail e sem joinedAt. Empresa nova da universal passa a
//             começar com motivos de perda padrão do modelo de funil (CompanySettings.lostReasons; formato igual).
