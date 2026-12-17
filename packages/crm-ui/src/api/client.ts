import type {
  Activity,
  ActivityInput,
  ApiError,
  ApiErrorCode,
  AuditEntry,
  CompanyCreateInput,
  CompanyCreateResponse,
  CompanySettings,
  CompanySettingsPatch,
  Contact,
  ContactExport,
  ContactInput,
  ContactListQuery,
  ContactPatch,
  ContentSource,
  ContentSourceInput,
  Dashboard,
  Deal,
  DealInput,
  DealListQuery,
  DealPatch,
  DealStageChange,
  Id,
  ImportCommitRequest,
  ImportCommitResponse,
  ImportPreviewRequest,
  ImportPreviewResponse,
  Invite,
  InviteAcceptInput,
  InviteAcceptResponse,
  InviteInput,
  InvitePreview,
  Member,
  MemberListItem,
  Page,
  Pipeline,
  PipelineInput,
  PlatformCompany,
  Role,
  SessionResponse,
  Suggestion,
  SuggestionDecision,
  Task,
  TaskInput,
  TaskPatch,
  TaskListQuery,
} from '@gl12/crm-contract'

/** Tipo de erro, para a interface decidir o que mostrar/oferecer. */
export type ApiErrorKind = 'network' | 'unauthorized' | 'forbidden' | 'not_found' | 'conflict' | 'validation' | 'too_large' | 'rate_limited' | 'server'

const DEFAULT_MESSAGES: Record<ApiErrorKind, string> = {
  network: 'Sem conexão com o servidor. Verifique a internet e tente de novo.',
  unauthorized: 'Sua sessão expirou. Entre de novo para continuar.',
  forbidden: 'Você não tem permissão para fazer isso.',
  not_found: 'Não encontrado. Pode ter sido apagado ou você não tem acesso.',
  conflict: 'Já existe um registro com esses dados.',
  validation: 'Alguns dados estão inválidos. Confira os campos.',
  too_large: 'O conteúdo enviado é grande demais.',
  rate_limited: 'Muitas tentativas seguidas. Aguarde um pouco e tente de novo.',
  server: 'O servidor teve um problema. Tente de novo em instantes.',
}

export class CrmApiError extends Error {
  readonly status: number
  readonly kind: ApiErrorKind
  readonly duplicateOf?: Id
  readonly fields?: Record<string, string>
  /** v1.3: motivo de máquina (e-mail não confirmado, login recente exigido, App Check). */
  readonly code?: ApiErrorCode

  constructor(status: number, body: Partial<ApiError> | null, kind?: ApiErrorKind) {
    const k = kind ?? kindFromStatus(status)
    // Mensagens do servidor já vêm em português e sem detalhes internos; 5xx usa a nossa.
    const serverMsg = typeof body?.error === 'string' && body.error.trim() && k !== 'server' ? body.error : undefined
    super(serverMsg ?? DEFAULT_MESSAGES[k])
    this.name = 'CrmApiError'
    this.status = status
    this.kind = k
    if (body?.duplicateOf) this.duplicateOf = body.duplicateOf
    if (body?.fields && typeof body.fields === 'object') this.fields = body.fields
    if (body?.code === 'email_not_verified' || body?.code === 'reauth_required' || body?.code === 'app_check_required') this.code = body.code
  }

  get isDuplicate() {
    return this.kind === 'conflict' && Boolean(this.duplicateOf)
  }
}

function kindFromStatus(status: number): ApiErrorKind {
  if (status === 0) return 'network'
  if (status === 401) return 'unauthorized'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'not_found'
  if (status === 409) return 'conflict'
  if (status === 400 || status === 422) return 'validation'
  if (status === 413) return 'too_large'
  if (status === 429) return 'rate_limited'
  return 'server'
}

export function errorMessage(err: unknown): string {
  if (err instanceof CrmApiError) return err.message
  return DEFAULT_MESSAGES.server
}

export type CrmClientConfig = {
  /** Ex.: "/api/crm" ou "https://api.exemplo.com/api/crm" (VITE_CRM_API_URL). */
  baseUrl: string
  /** ID token do Firebase do usuário logado. `forceRefresh` = renovar (usado após um 401). */
  getToken: (forceRefresh?: boolean) => Promise<string | null>
  /** Empresa selecionada (header X-Company-Id). */
  getCompanyId?: () => string | null | undefined
  /** Chamado quando o servidor recusa a sessão mesmo após renovar o token. */
  onUnauthorized?: () => void
  /**
   * Ação sensível recusada por falta de login recente (403 code 'reauth_required'): pede a senha de novo.
   * Resolve `true` se a pessoa confirmou (o pedido é repetido uma vez, com token novo) ou `false` se desistiu.
   */
  onReauthRequired?: () => Promise<boolean>
  /** Cabeçalhos extras por requisição (ex.: X-Firebase-AppCheck quando o App Check está ligado). */
  getExtraHeaders?: () => Promise<Record<string, string>>
  fetch?: typeof fetch
}

type Query = Record<string, string | number | boolean | undefined | null>
type RequestOpts = { query?: Query; body?: unknown; company?: boolean }

export function buildQuery(q?: Query): string {
  if (!q) return ''
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(q)) {
    if (v === undefined || v === null) continue // '' é enviado (ex.: contentSourceId= "sem origem")
    p.set(k, String(v))
  }
  const s = p.toString()
  return s ? `?${s}` : ''
}

export function createCrmClient(config: CrmClientConfig) {
  const base = config.baseUrl.replace(/\/+$/, '')
  const doFetch: typeof fetch = config.fetch ?? ((...args) => globalThis.fetch(...args))

  async function request<T>(method: string, path: string, opts: RequestOpts = {}): Promise<T> {
    const url = `${base}${path}${buildQuery(opts.query)}`
    const send = async (forceRefresh: boolean) => {
      const headers: Record<string, string> = { Accept: 'application/json', ...(await config.getExtraHeaders?.()) }
      const token = await config.getToken(forceRefresh)
      if (token) headers.Authorization = `Bearer ${token}`
      if (opts.company !== false) {
        const cid = config.getCompanyId?.()
        if (cid) headers['X-Company-Id'] = cid
      }
      if (opts.body !== undefined) headers['Content-Type'] = 'application/json'
      return doFetch(url, { method, headers, body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined })
    }

    let res: Response
    try {
      res = await send(false)
      if (res.status === 401) res = await send(true) // token pode ter expirado: renova uma vez
    } catch {
      throw new CrmApiError(0, null, 'network')
    }

    const readBody = async (r: Response): Promise<unknown> => {
      const text = await r.text().catch(() => '')
      if (!text) return null
      try {
        return JSON.parse(text)
      } catch {
        return null
      }
    }

    if (res.status === 204) return undefined as T
    let body = await readBody(res)
    // Ação sensível sem login recente: confirma a senha e repete UMA vez com token novo (auth_time atualizado).
    if (res.status === 403 && (body as Partial<ApiError> | null)?.code === 'reauth_required' && config.onReauthRequired) {
      if (await config.onReauthRequired()) {
        try {
          res = await send(true)
        } catch {
          throw new CrmApiError(0, null, 'network')
        }
        if (res.status === 204) return undefined as T
        body = await readBody(res)
      }
    }
    if (!res.ok) {
      if (res.status === 401) config.onUnauthorized?.()
      throw new CrmApiError(res.status, (body as Partial<ApiError>) ?? null)
    }
    return body as T
  }

  const get = <T>(path: string, query?: Query, company = true) => request<T>('GET', path, { query, company })
  const post = <T>(path: string, body?: unknown, company = true) => request<T>('POST', path, { body: body ?? {}, company })
  const patch = <T>(path: string, body: unknown) => request<T>('PATCH', path, { body })
  const put = <T>(path: string, body: unknown) => request<T>('PUT', path, { body })
  const del = (path: string) => request<void>('DELETE', path)
  const enc = encodeURIComponent

  return {
    request,
    session: () => get<SessionResponse>('/session', undefined, false),
    /** v1.3 — encerra as sessões do usuário em todos os aparelhos (login recente). */
    revokeSessions: () => post<void>('/session/revoke', {}, false),

    contacts: {
      list: (q: ContactListQuery = {}) => get<Page<Contact>>('/contacts', q),
      get: (id: Id) => get<Contact>(`/contacts/${enc(id)}`),
      create: (input: ContactInput) => post<Contact>('/contacts', input),
      update: (id: Id, patchBody: ContactPatch) => patch<Contact>(`/contacts/${enc(id)}`, patchBody),
      remove: (id: Id) => del(`/contacts/${enc(id)}`),
      export: (id: Id) => get<ContactExport>(`/contacts/${enc(id)}/export`),
      activities: (id: Id) => get<{ items: Activity[] }>(`/contacts/${enc(id)}/activities`),
      addActivity: (id: Id, input: ActivityInput) => post<Activity>(`/contacts/${enc(id)}/activities`, input),
      importPreview: (input: ImportPreviewRequest) => post<ImportPreviewResponse>('/contacts/import/preview', input),
      importCommit: (input: ImportCommitRequest) => post<ImportCommitResponse>('/contacts/import/commit', input),
    },

    contentSources: {
      list: () => get<{ items: ContentSource[] }>('/content-sources'),
      create: (input: ContentSourceInput) => post<ContentSource>('/content-sources', input),
      update: (id: Id, input: Partial<ContentSourceInput>) => patch<ContentSource>(`/content-sources/${enc(id)}`, input),
    },

    pipelines: {
      list: () => get<{ items: Pipeline[] }>('/pipelines'),
      create: (input: PipelineInput) => post<Pipeline>('/pipelines', input),
      update: (id: Id, input: PipelineInput) => put<Pipeline>(`/pipelines/${enc(id)}`, input),
    },

    deals: {
      list: (q: DealListQuery = {}) => get<Page<Deal>>('/deals', q),
      get: (id: Id) => get<Deal>(`/deals/${enc(id)}`),
      create: (input: DealInput) => post<Deal>('/deals', input),
      update: (id: Id, input: DealPatch) => patch<Deal>(`/deals/${enc(id)}`, input),
      moveStage: (id: Id, input: DealStageChange) => patch<Deal>(`/deals/${enc(id)}/stage`, input),
      remove: (id: Id) => del(`/deals/${enc(id)}`),
    },

    tasks: {
      list: (q: TaskListQuery = {}) => get<{ items: Task[] }>('/tasks', q),
      create: (input: TaskInput) => post<Task>('/tasks', input),
      update: (id: Id, input: TaskPatch) => patch<Task>(`/tasks/${enc(id)}`, input),
      remove: (id: Id) => del(`/tasks/${enc(id)}`),
    },

    suggestions: {
      list: () => get<{ items: Suggestion[] }>('/suggestions'),
      decide: (key: string, decision: SuggestionDecision) => patch<{ ok: true; task?: Task }>(`/suggestions/${enc(key)}`, decision),
    },

    dashboard: () => get<Dashboard>('/dashboard'),

    settings: {
      get: () => get<CompanySettings>('/settings'),
      update: (input: CompanySettingsPatch) => patch<CompanySettings>('/settings', input),
    },

    members: {
      list: () => get<{ items: MemberListItem[] }>('/members'),
      update: (uid: string, input: { role: Role }) => patch<Member>(`/members/${enc(uid)}`, input),
      remove: (uid: string) => del(`/members/${enc(uid)}`),
    },

    invites: {
      list: () => get<{ items: Invite[] }>('/invites'),
      create: (input: InviteInput) => post<Invite>('/members/invite', input),
      revoke: (id: Id) => del(`/invites/${enc(id)}`),
      /** Prévia do convite (empresa, papel, validade, e-mail mascarado) antes de aceitar. Não exige empresa. */
      preview: (code: string) => get<InvitePreview>(`/invites/${enc(code)}`, undefined, false),
      accept: (code: string, input: InviteAcceptInput = {}) => post<InviteAcceptResponse>(`/invites/${enc(code)}/accept`, input, false),
    },

    audit: (after?: string) => get<Page<AuditEntry>>('/audit', { after }),

    platform: {
      listCompanies: () => get<{ items: PlatformCompany[] }>('/platform/companies', undefined, false),
      createCompany: (input: CompanyCreateInput) => post<CompanyCreateResponse>('/platform/companies', input, false),
    },
  }
}

export type CrmClient = ReturnType<typeof createCrmClient>
