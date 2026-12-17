import { CONTENT_KINDS, type CompanySettings, type CompanySettingsPatch, type ContentKind, type ContentSource, type ContentSourceInput } from '@gl12/crm-contract'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ExternalLink, Pencil, Plus, Tag, Video, X } from 'lucide-react'
import { type FormEvent, type ReactNode, useState } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { keys, useCid, useContentSources, useInvalidateCompany, useSettings } from '../api/hooks'
import { CompanyMark } from '../components/CompanyMark'
import { Dialog } from '../components/Dialog'
import { useToast } from '../components/toast-context'
import { Badge, Button, Card, CardHeader, EmptyState, ErrorState, Field, InlineError, Input, PageHeader, Select, Skeleton, Switch } from '../components/ui'
import { cx } from '../lib/cx'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { formatDate, normalizeText } from '../lib/format'
import { type Action, can } from '../lib/permissions'
import { parseHex } from '../lib/theme'
import { PipelineSettings } from './settings/PipelineSettings'
import { TeamSettings } from './settings/TeamSettings'
import { useOnChange } from '../lib/useOnChange'

type TabDef = { to: string; label: string; view?: Action; element: ReactNode }

export function SettingsScreen() {
  const { path, brandingEditable } = useCrmConfig()
  const { role } = useCompany()
  const allTabs: TabDef[] = [
    { to: 'geral', label: 'Geral', element: <GeneralSettings /> },
    { to: 'funil', label: 'Funil e etapas', element: <PipelineSettings /> },
    { to: 'etiquetas', label: 'Etiquetas', element: <ListSettings field="tags" /> },
    { to: 'origens', label: 'Origens de conteúdo', element: <SourcesSettings /> },
    { to: 'perda', label: 'Motivos de perda', element: <ListSettings field="lostReasons" /> },
    { to: 'equipe', label: 'Equipe', view: 'members.view', element: <TeamSettings /> },
    { to: 'marca', label: 'Marca', element: <BrandSettings editable={brandingEditable} /> },
  ]
  const tabs = allTabs.filter((t) => !t.view || can(role, t.view))

  return (
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader title="Configurações" description={can(role, 'settings.manage') ? 'Ajustes da empresa. Só administradores alteram funis e configurações gerais.' : 'Você pode consultar; alterações são feitas por um administrador.'} />
      <div className="flex flex-col gap-6 md:flex-row">
        <nav aria-label="Seções das configurações" className="scrollbar-thin -mx-4 overflow-x-auto px-4 md:mx-0 md:w-48 md:shrink-0 md:overflow-visible md:px-0">
          <ul className="flex gap-1 md:flex-col">
            {tabs.map((t) => (
              <li key={t.to}>
                <NavLink
                  to={path(`configuracoes/${t.to}`)}
                  className={({ isActive }) =>
                    cx('block rounded-md px-2.5 py-1.5 text-[13.5px] font-medium whitespace-nowrap transition-colors', isActive ? 'bg-surface text-fg shadow-subtle ring-1 ring-line' : 'text-muted hover:bg-hover hover:text-fg')
                  }
                >
                  {t.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 flex-1">
          <Routes>
            <Route index element={<Navigate to={path('configuracoes/geral')} replace />} />
            {tabs.map((t) => (
              <Route key={t.to} path={t.to} element={t.element} />
            ))}
            <Route path="*" element={<Navigate to={path('configuracoes/geral')} replace />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}

/** Atualiza as configurações e o cache. */
function useSaveSettings() {
  const { client } = useCrmConfig()
  const cid = useCid()
  const qc = useQueryClient()
  const toast = useToast()
  return useMutation({
    mutationFn: (patch: CompanySettingsPatch) => client.settings.update(patch),
    onSuccess: (s) => {
      qc.setQueryData(keys.settings(cid), s)
      toast.success('Configurações salvas.')
    },
    onError: (e) => toast.error((e as Error).message),
  })
}

function SettingsLoader({ children }: { children: (s: CompanySettings) => ReactNode }) {
  const settings = useSettings()
  if (settings.isPending) return <Skeleton className="h-48 w-full rounded-xl" />
  if (settings.isError) return <Card><ErrorState error={settings.error} onRetry={() => void settings.refetch()} /></Card>
  return <>{children(settings.data)}</>
}

function GeneralSettings() {
  const { role } = useCompany()
  const editable = can(role, 'settings.manage')
  const save = useSaveSettings()
  return (
    <SettingsLoader>
      {(s) => (
        <Card>
          <CardHeader title="Geral" />
          <div className="flex flex-col gap-6 px-4 py-5 sm:px-5">
            <Switch
              label="Esconder valores dos negócios para atendentes"
              description="Atendentes deixam de ver valores no funil, no painel e nos negócios."
              checked={s.hideValuesFromAtendente}
              disabled={!editable || save.isPending}
              onChange={(v) => save.mutate({ hideValuesFromAtendente: v })}
            />
            <StaleDaysField value={s.defaultStaleDays} editable={editable} saving={save.isPending} onSave={(n) => save.mutate({ defaultStaleDays: n })} />
          </div>
        </Card>
      )}
    </SettingsLoader>
  )
}

function StaleDaysField({ value, editable, saving, onSave }: { value: number; editable: boolean; saving: boolean; onSave: (n: number) => void }) {
  const [v, setV] = useState(String(value))
  const [err, setErr] = useState<string | null>(null)
  useOnChange(value, (n) => setV(String(n)))
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n = Number(v)
    if (!Number.isInteger(n) || n < 1 || n > 365) {
      setErr('Use um número inteiro de 1 a 365.')
      return
    }
    setErr(null)
    onSave(n)
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:items-end">
      <Field label="Dias para considerar um negócio “parado”" hint="Vale para etapas que não definem o próprio limite. Gera sugestão em “Próximas melhores ações”." error={err ?? undefined} className="flex-1">
        {(p) => <Input {...p} type="number" min={1} max={365} value={v} onChange={(e) => setV(e.target.value)} disabled={!editable} className="w-28" />}
      </Field>
      {editable && (
        <Button type="submit" loading={saving} disabled={v === String(value)} className="sm:mb-6">
          Salvar
        </Button>
      )}
    </form>
  )
}

const LIST_COPY = {
  tags: { title: 'Etiquetas', desc: 'Sugestões de etiquetas ao cadastrar contatos. Ficam sem acento e em minúsculas.', placeholder: 'Nova etiqueta', empty: 'Nenhuma etiqueta cadastrada.', max: 30, icon: <Tag aria-hidden /> },
  lostReasons: { title: 'Motivos de perda', desc: 'Opções pedidas ao marcar um negócio como perdido (sempre dá para escrever outro).', placeholder: 'Novo motivo', empty: 'Nenhum motivo cadastrado. Ao perder um negócio, a pessoa escreve o motivo.', max: 80, icon: <X aria-hidden /> },
} as const

function ListSettings({ field }: { field: 'tags' | 'lostReasons' }) {
  const { role } = useCompany()
  const editable = can(role, 'settings.manage')
  const save = useSaveSettings()
  const [draft, setDraft] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const copy = LIST_COPY[field]
  return (
    <SettingsLoader>
      {(s) => {
        const list = s[field]
        const add = (e: FormEvent) => {
          e.preventDefault()
          const value = field === 'tags' ? normalizeText(draft) : draft.trim()
          if (!value) return
          if (value.length > copy.max) return setErr(`Use até ${copy.max} caracteres.`)
          if (list.some((x) => normalizeText(x) === normalizeText(value))) return setErr('Já está na lista.')
          setErr(null)
          save.mutate({ [field]: [...list, value] }, { onSuccess: () => setDraft('') })
        }
        return (
          <Card>
            <CardHeader title={copy.title} description={copy.desc} />
            {editable && (
              <form onSubmit={add} className="flex gap-2 border-b border-line px-4 py-3 sm:px-5">
                <Input aria-label={copy.placeholder} placeholder={copy.placeholder} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={copy.max} invalid={Boolean(err)} />
                <Button type="submit" icon={<Plus className="size-4" aria-hidden />} loading={save.isPending}>
                  Adicionar
                </Button>
              </form>
            )}
            {err && <p role="alert" className="px-5 pt-2 text-[13px] text-danger">{err}</p>}
            {list.length ? (
              <ul className="flex flex-wrap gap-2 px-4 py-4 sm:px-5">
                {list.map((x) => (
                  <li key={x} className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-sunken pr-1 pl-3 text-[13px] text-fg">
                    {x}
                    {editable && (
                      <button type="button" aria-label={`Remover ${x}`} disabled={save.isPending} onClick={() => save.mutate({ [field]: list.filter((y) => y !== x) })} className="rounded p-1 text-muted hover:bg-hover hover:text-fg">
                        <X className="size-3.5" aria-hidden />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={copy.icon} title={copy.empty} />
            )}
          </Card>
        )
      }}
    </SettingsLoader>
  )
}

const KIND_LABELS: Record<ContentKind, string> = { video: 'Vídeo', post: 'Post', anuncio: 'Anúncio', outro: 'Outro' }

function SourcesSettings() {
  const { role } = useCompany()
  const sources = useContentSources()
  const editable = can(role, 'contentSource.manage')
  const [editing, setEditing] = useState<ContentSource | 'new' | null>(null)
  return (
    <Card>
      <CardHeader
        title="Origens de conteúdo"
        description="Vídeos, posts e anúncios de onde os contatos chegam. Alimenta o “origem por vídeo” do painel."
        actions={
          editable ? (
            <Button size="sm" variant="primary" icon={<Plus className="size-3.5" aria-hidden />} onClick={() => setEditing('new')}>
              Nova origem
            </Button>
          ) : undefined
        }
      />
      {sources.isPending ? (
        <div className="p-5"><Skeleton className="h-20 w-full" /></div>
      ) : sources.isError ? (
        <ErrorState error={sources.error} onRetry={() => void sources.refetch()} />
      ) : !sources.data.length ? (
        <EmptyState icon={<Video aria-hidden />} title="Nenhuma origem cadastrada" description="Cadastre os vídeos e posts que trazem contatos para saber qual conteúdo vende." actions={editable ? <Button onClick={() => setEditing('new')}>Cadastrar a primeira</Button> : undefined} />
      ) : (
        <ul className="divide-y divide-line">
          {[...sources.data].sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name)).map((s) => (
            <li key={s.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
              <div className="min-w-0 flex-1">
                <p className={cx('truncate text-sm font-medium', s.active ? 'text-fg' : 'text-muted')}>{s.name}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-muted">
                  <span>{KIND_LABELS[s.kind]}</span>
                  {s.publishedAt && <span>· publicado em {formatDate(s.publishedAt)}</span>}
                  {s.url && (
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-accent-text hover:underline">
                      · abrir <ExternalLink className="size-3" aria-hidden />
                    </a>
                  )}
                </p>
              </div>
              {!s.active && <Badge>Inativa</Badge>}
              {editable && (
                <Button size="sm" variant="ghost" icon={<Pencil className="size-3.5" aria-hidden />} onClick={() => setEditing(s)}>
                  Editar
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <SourceDialog source={editing} onClose={() => setEditing(null)} />
    </Card>
  )
}

function SourceDialog({ source, onClose }: { source: ContentSource | 'new' | null; onClose: () => void }) {
  const { client } = useCrmConfig()
  const invalidate = useInvalidateCompany()
  const toast = useToast()
  const isNew = source === 'new'
  const existing = source && source !== 'new' ? source : null
  const [name, setName] = useState('')
  const [kind, setKind] = useState<ContentKind>('video')
  const [publishedAt, setPublishedAt] = useState('')
  const [url, setUrl] = useState('')
  const [active, setActive] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})
  useOnChange(source, (src) => {
    if (!src) return
    const cur = src !== 'new' ? src : null
    setName(cur?.name ?? '')
    setKind(cur?.kind ?? 'video')
    setPublishedAt(cur?.publishedAt ?? '')
    setUrl(cur?.url ?? '')
    setActive(cur?.active ?? true)
    setErrors({})
  })
  const save = useMutation({
    mutationFn: (input: ContentSourceInput) => (existing ? client.contentSources.update(existing.id, input) : client.contentSources.create(input)),
    onSuccess: () => {
      void invalidate('content-sources')
      toast.success(existing ? 'Origem atualizada.' : 'Origem cadastrada.')
      onClose()
    },
  })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = 'Dê um nome (ex.: o tema do vídeo).'
    else if (name.trim().length > 80) errs.name = 'Use até 80 caracteres.'
    if (url.trim() && !/^https?:\/\/\S+$/.test(url.trim())) errs.url = 'O link precisa começar com http:// ou https://'
    setErrors(errs)
    if (Object.keys(errs).length) return
    save.mutate({ name: name.trim(), kind, active, ...(publishedAt ? { publishedAt } : {}), ...(url.trim() ? { url: url.trim() } : {}) })
  }
  return (
    <Dialog
      open={Boolean(source)}
      onClose={onClose}
      title={isNew ? 'Nova origem de conteúdo' : 'Editar origem'}
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit" form="source-form" loading={save.isPending}>
            Salvar
          </Button>
        </>
      }
    >
      <form id="source-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Nome" required error={errors.name}>
          {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} data-autofocus />}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tipo">
            {(p) => (
              <Select {...p} value={kind} onChange={(e) => setKind(e.target.value as ContentKind)}>
                {CONTENT_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {KIND_LABELS[k]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Publicado em" optional>
            {(p) => <Input {...p} type="date" value={publishedAt} onChange={(e) => setPublishedAt(e.target.value)} />}
          </Field>
        </div>
        <Field label="Link" optional error={errors.url}>
          {(p) => <Input {...p} type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />}
        </Field>
        {!isNew && <Switch label="Ativa" description="Origens inativas não aparecem para novos contatos, mas o histórico continua." checked={active} onChange={setActive} />}
        {save.error && <InlineError>{(save.error as Error).message}</InlineError>}
      </form>
    </Dialog>
  )
}

function BrandSettings({ editable: editionAllows }: { editable: boolean }) {
  const { role, company } = useCompany()
  const editable = editionAllows && can(role, 'settings.manage')
  const save = useSaveSettings()
  const qc = useQueryClient()
  return (
    <SettingsLoader>
      {(s) => <BrandForm key={JSON.stringify(s.branding)} settings={s} editable={editable} editionAllows={editionAllows} fallbackName={company.name} saving={save.isPending} onSave={(b) => save.mutate({ branding: b }, { onSuccess: () => void qc.invalidateQueries({ queryKey: keys.session }) })} error={save.error} />}
    </SettingsLoader>
  )
}

function BrandForm({ settings, editable, editionAllows, fallbackName, saving, onSave, error }: { settings: CompanySettings; editable: boolean; editionAllows: boolean; fallbackName: string; saving: boolean; onSave: (b: CompanySettings['branding']) => void; error: unknown }) {
  const [name, setName] = useState(settings.branding.displayName || fallbackName)
  const [color, setColor] = useState(settings.branding.primaryColor || '#3B5BDB')
  const [logo, setLogo] = useState(settings.branding.logoUrl ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = 'Informe o nome exibido.'
    if (!parseHex(color)) errs.color = 'Use o formato #RRGGBB.'
    if (logo.trim() && !/^https:\/\/\S+$/.test(logo.trim())) errs.logo = 'O link precisa começar com https://'
    setErrors(errs)
    if (Object.keys(errs).length) return
    onSave({ displayName: name.trim(), primaryColor: color.toUpperCase(), ...(logo.trim() ? { logoUrl: logo.trim() } : {}) })
  }
  return (
    <Card>
      <CardHeader title="Marca" description={editionAllows ? 'Nome, cor e logo que aparecem no CRM para a sua equipe.' : 'Na edição privada a marca é fixa (definida no código).'} />
      <form onSubmit={submit} noValidate className="flex flex-col gap-5 px-4 py-5 sm:px-5">
        <div className="flex items-center gap-3 rounded-lg border border-line bg-sunken px-3 py-3">
          <CompanyMark branding={{ displayName: name || fallbackName, primaryColor: parseHex(color) ? color : '#3B5BDB', logoUrl: logo || undefined }} size="lg" />
          <div>
            <p className="text-sm font-semibold text-fg">{name || fallbackName}</p>
            <p className="font-mono text-[12px] text-muted">{color.toUpperCase()}</p>
          </div>
        </div>
        <Field label="Nome exibido" required error={errors.name}>
          {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} disabled={!editable} maxLength={80} />}
        </Field>
        <Field label="Cor principal" error={errors.color} hint="O contraste dos textos é ajustado automaticamente.">
          {(p) => (
            <div className="flex gap-2">
              <input type="color" aria-label="Escolher cor" value={parseHex(color) ? color : '#3B5BDB'} onChange={(e) => setColor(e.target.value)} disabled={!editable} className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-line-strong bg-surface p-1 disabled:cursor-not-allowed" />
              <Input {...p} value={color} onChange={(e) => setColor(e.target.value)} disabled={!editable} className="w-32 font-mono uppercase" maxLength={7} />
            </div>
          )}
        </Field>
        <Field label="Link da logo" optional error={errors.logo} hint="Endereço https de uma imagem quadrada.">
          {(p) => <Input {...p} value={logo} onChange={(e) => setLogo(e.target.value)} disabled={!editable} inputMode="url" placeholder="https://" />}
        </Field>
        {error != null && <InlineError>{(error as Error).message}</InlineError>}
        {editable && (
          <div className="flex justify-end">
            <Button type="submit" variant="primary" loading={saving}>
              Salvar marca
            </Button>
          </div>
        )}
      </form>
    </Card>
  )
}
