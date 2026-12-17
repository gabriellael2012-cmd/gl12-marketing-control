import { CHANNEL_LABELS, CHANNELS, type Channel, type ContactInput, type ImportCommitResponse, type ImportPreviewRequest, type ImportPreviewResponse } from '@gl12/crm-contract'
import { useMutation } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2, ChevronLeft, Copy, FileSpreadsheet, FileUp, Upload, XCircle } from 'lucide-react'
import { type DragEvent, type FormEvent, useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useContentSources, useInvalidateCompany, useMembers } from '../api/hooks'
import { Badge, Button, Card, Checkbox, Field, InlineError, PageHeader, Select, Textarea, cx } from '../components/ui'
import { useCrmConfig } from '../context/CrmContext'
import { guessMapping, MAPPABLE_FIELDS, MAX_COMMIT_ROWS, MAX_CSV_BYTES, readCsvHeader } from '../lib/csv'
import { formatInt, formatPhone } from '../lib/format'

type Step = 'upload' | 'map' | 'preview' | 'done'
type Defaults = ImportPreviewRequest['defaults']

const STEPS: Array<{ id: Step; label: string }> = [
  { id: 'upload', label: 'Arquivo' },
  { id: 'map', label: 'Colunas' },
  { id: 'preview', label: 'Prévia' },
  { id: 'done', label: 'Pronto' },
]

/** Linhas que podem ser gravadas: sem erros (duplicados entram só se a pessoa quiser). */
export function rowsToCommit(preview: ImportPreviewResponse, skipDuplicates: boolean): ContactInput[] {
  return preview.rows.filter((r) => r.data && r.errors.length === 0 && (r.ok || r.duplicateOf) && !(skipDuplicates && r.duplicateOf)).map((r) => r.data!)
}

export function ImportScreen() {
  const { client, path, user } = useCrmConfig()
  const invalidate = useInvalidateCompany()
  const [step, setStep] = useState<Step>('upload')
  const [file, setFile] = useState<{ name: string; text: string } | null>(null)
  const [columns, setColumns] = useState<string[]>([])
  const [mapping, setMapping] = useState<ImportPreviewRequest['mapping']>({})
  const [defaults, setDefaults] = useState<Defaults>({ channel: '' as Channel, consentText: '', consentGiven: true, contentSourceId: '', ownerId: user.uid })
  const [preview, setPreview] = useState<ImportPreviewResponse | null>(null)
  const [skipDuplicates, setSkipDuplicates] = useState(true)
  const [result, setResult] = useState<ImportCommitResponse | null>(null)

  const previewMut = useMutation({
    mutationFn: (req: ImportPreviewRequest) => client.contacts.importPreview(req),
    onSuccess: (res) => {
      setPreview(res)
      setStep('preview')
    },
  })
  const commitMut = useMutation({
    mutationFn: async (rows: ContactInput[]) => {
      const total: ImportCommitResponse = { created: 0, skipped: 0, errors: [] }
      for (let i = 0; i < rows.length; i += MAX_COMMIT_ROWS) {
        const chunk = rows.slice(i, i + MAX_COMMIT_ROWS)
        const r = await client.contacts.importCommit({ rows: chunk, skipDuplicates })
        total.created += r.created
        total.skipped += r.skipped
        total.errors.push(...r.errors.map((e) => ({ ...e, index: e.index + i })))
      }
      return total
    },
    onSuccess: (res) => {
      setResult(res)
      setStep('done')
      void invalidate('contacts')
      void invalidate('dashboard')
    },
  })

  const restart = () => {
    setStep('upload')
    setFile(null)
    setColumns([])
    setMapping({})
    setPreview(null)
    setResult(null)
    previewMut.reset()
    commitMut.reset()
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader title="Importar contatos (CSV)" description="Confira tudo na prévia antes de gravar. Nada é enviado aos contatos." />
      <ol className="mb-5 flex items-center gap-2 text-[13px]" aria-label="Etapas da importação">
        {STEPS.map((s, i) => {
          const idx = STEPS.findIndex((x) => x.id === step)
          const state = i < idx ? 'done' : i === idx ? 'current' : 'todo'
          return (
            <li key={s.id} className="flex items-center gap-2" aria-current={state === 'current' ? 'step' : undefined}>
              <span className={cx('flex size-6 items-center justify-center rounded-full text-[12px] font-semibold', state === 'current' ? 'bg-accent text-accent-fg' : state === 'done' ? 'bg-accent-soft text-accent-text' : 'bg-sunken text-muted ring-1 ring-line')}>{i + 1}</span>
              <span className={cx('hidden sm:inline', state === 'current' ? 'font-medium text-fg' : 'text-muted')}>{s.label}</span>
              {i < STEPS.length - 1 && <span className="mx-1 h-px w-6 bg-line-strong sm:w-10" aria-hidden />}
            </li>
          )
        })}
      </ol>

      {step === 'upload' && (
        <UploadStep
          onLoaded={(name, text) => {
            const { columns: cols } = readCsvHeader(text)
            setFile({ name, text })
            setColumns(cols)
            setMapping(guessMapping(cols))
            setStep('map')
          }}
        />
      )}
      {step === 'map' && file && (
        <MapStep
          fileName={file.name}
          columns={columns}
          mapping={mapping}
          setMapping={setMapping}
          defaults={defaults}
          setDefaults={setDefaults}
          loading={previewMut.isPending}
          error={previewMut.error}
          onBack={restart}
          onSubmit={() => previewMut.mutate({ csv: file.text, mapping, defaults: { ...defaults, consentText: defaults.consentText.trim() } })}
        />
      )}
      {step === 'preview' && preview && (
        <PreviewStep
          preview={preview}
          skipDuplicates={skipDuplicates}
          setSkipDuplicates={setSkipDuplicates}
          loading={commitMut.isPending}
          error={commitMut.error}
          onBack={() => setStep('map')}
          onCommit={() => commitMut.mutate(rowsToCommit(preview, skipDuplicates))}
        />
      )}
      {step === 'done' && result && (
        <Card className="p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-success" aria-hidden />
            <div>
              <h2 className="text-lg font-semibold text-fg">Importação concluída</h2>
              <p className="mt-1 text-sm text-muted">
                {formatInt(result.created)} {result.created === 1 ? 'contato criado' : 'contatos criados'}
                {result.skipped ? ` · ${formatInt(result.skipped)} ${result.skipped === 1 ? 'ignorado (duplicado)' : 'ignorados (duplicados)'}` : ''}
                {result.errors.length ? ` · ${formatInt(result.errors.length)} com erro` : ''}.
              </p>
            </div>
          </div>
          {result.errors.length > 0 && (
            <ul className="mt-4 max-h-56 overflow-y-auto rounded-lg border border-line text-[13px]">
              {result.errors.map((e) => (
                <li key={e.index} className="border-b border-line px-3 py-2 last:border-0">
                  <span className="font-medium text-fg">Item {e.index + 1}:</span> <span className="text-danger">{e.error}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to={path('contatos')} className="inline-flex h-9 items-center rounded-lg bg-accent px-3.5 text-sm font-medium text-accent-fg hover:bg-accent-hover">
              Ver contatos
            </Link>
            <Button onClick={restart}>Importar outro arquivo</Button>
          </div>
        </Card>
      )}
    </div>
  )
}

function UploadStep({ onLoaded }: { onLoaded: (name: string, text: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [over, setOver] = useState(false)
  const inputId = useId()

  const handle = async (f: File | undefined) => {
    setError(null)
    if (!f) return
    if (!/\.csv$/i.test(f.name) && f.type !== 'text/csv') {
      setError('Escolha um arquivo .csv (no Excel ou Google Planilhas: Arquivo → Salvar/Baixar como → CSV).')
      return
    }
    if (f.size > MAX_CSV_BYTES) {
      setError('O arquivo passa de 2 MB. Divida em partes menores e importe uma de cada vez.')
      return
    }
    const text = await f.text()
    const { columns } = readCsvHeader(text)
    if (!text.trim() || columns.length === 0 || (columns.length === 1 && !columns[0])) {
      setError('O arquivo está vazio ou sem a linha de cabeçalho (nomes das colunas).')
      return
    }
    onLoaded(f.name, text)
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    void handle(e.dataTransfer.files?.[0])
  }

  return (
    <Card className="p-4 sm:p-6">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cx('flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors', over ? 'border-accent bg-accent-soft' : 'border-line-strong')}
      >
        <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-sunken text-muted ring-1 ring-line">
          <FileSpreadsheet className="size-6" aria-hidden />
        </div>
        <p className="text-sm font-semibold text-fg">Arraste o arquivo CSV para cá</p>
        <p className="mt-1 text-[13px] text-muted">ou escolha no seu computador · até 2 MB · primeira linha com os nomes das colunas</p>
        <input ref={inputRef} id={inputId} type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => void handle(e.target.files?.[0])} aria-label="Escolher arquivo CSV" />
        <Button className="mt-4" variant="primary" icon={<Upload className="size-4" aria-hidden />} onClick={() => inputRef.current?.click()}>
          Escolher arquivo
        </Button>
        {error && (
          <div className="mt-4 w-full max-w-md text-left">
            <InlineError>{error}</InlineError>
          </div>
        )}
      </div>
    </Card>
  )
}

function MapStep({
  fileName,
  columns,
  mapping,
  setMapping,
  defaults,
  setDefaults,
  loading,
  error,
  onBack,
  onSubmit,
}: {
  fileName: string
  columns: string[]
  mapping: ImportPreviewRequest['mapping']
  setMapping: (m: ImportPreviewRequest['mapping']) => void
  defaults: Defaults
  setDefaults: (d: Defaults) => void
  loading: boolean
  error: unknown
  onBack: () => void
  onSubmit: () => void
}) {
  const sources = useContentSources()
  const members = useMembers()
  const { user } = useCrmConfig()
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!mapping.name) errs.name = 'Escolha a coluna que tem o nome.'
    if (!defaults.channel) errs.channel = 'Escolha o canal de origem desses contatos.'
    if (!defaults.consentText.trim()) errs.consentText = 'Descreva como o consentimento foi obtido.'
    setErrors(errs)
    if (!Object.keys(errs).length) onSubmit()
  }
  const used = new Set(Object.values(mapping).filter(Boolean))

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <FileUp className="size-4 shrink-0 text-muted" aria-hidden />
            <span className="truncate font-medium text-fg">{fileName}</span>
            <Badge>{columns.length} colunas</Badge>
          </div>
          <Button size="sm" variant="ghost" onClick={onBack}>
            Trocar arquivo
          </Button>
        </div>
        <div className="px-4 py-4 sm:px-5">
          <h2 className="text-sm font-semibold text-fg">Qual coluna é cada campo?</h2>
          <p className="mt-0.5 text-[13px] text-muted">Já ligamos as colunas pelo nome. Confira antes de seguir; campo sem coluna fica vazio.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MAPPABLE_FIELDS.map((f) => (
              <Field key={f.key} label={f.label} required={f.key === 'name'} error={errors[f.key]}>
                {(p) => (
                  <Select {...p} value={mapping[f.key] ?? ''} onChange={(e) => setMapping({ ...mapping, [f.key]: e.target.value || undefined })}>
                    <option value="">— não importar —</option>
                    {columns.map((c, i) => (
                      <option key={`${c}-${i}`} value={c} disabled={used.has(c) && mapping[f.key] !== c}>
                        {c || `(coluna ${i + 1} sem nome)`}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            ))}
          </div>
        </div>
      </Card>

      <Card>
        <div className="px-4 py-4 sm:px-5">
          <h2 className="text-sm font-semibold text-fg">Valem para todos os contatos do arquivo</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Canal de origem" required error={errors.channel}>
              {(p) => (
                <Select {...p} value={defaults.channel} onChange={(e) => setDefaults({ ...defaults, channel: e.target.value as Channel })}>
                  <option value="">Escolha…</option>
                  {CHANNELS.map((c) => (
                    <option key={c} value={c}>
                      {CHANNEL_LABELS[c]}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Origem de conteúdo" optional>
              {(p) => (
                <Select {...p} value={defaults.contentSourceId ?? ''} onChange={(e) => setDefaults({ ...defaults, contentSourceId: e.target.value })}>
                  <option value="">Não sei</option>
                  {(sources.data ?? [])
                    .filter((s) => s.active)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                </Select>
              )}
            </Field>
            <Field label="Responsável">
              {(p) => (
                <Select {...p} value={defaults.ownerId ?? ''} onChange={(e) => setDefaults({ ...defaults, ownerId: e.target.value })}>
                  <option value="">Sem responsável</option>
                  <option value={user.uid}>Você</option>
                  {(members.data ?? [])
                    .filter((m) => m.uid !== user.uid)
                    .map((m) => (
                      <option key={m.uid} value={m.uid}>
                        {m.displayName || m.email}
                      </option>
                    ))}
                </Select>
              )}
            </Field>
            <div className="sm:col-span-2">
              <Checkbox
                label="Esses contatos autorizaram receber contato comercial"
                description="Desmarque se não houve autorização; o contato fica registrado como “não autorizou”."
                checked={defaults.consentGiven}
                onChange={(e) => setDefaults({ ...defaults, consentGiven: e.target.checked })}
              />
            </div>
            <Field label="Como / onde o consentimento foi obtido" required error={errors.consentText} className="sm:col-span-2">
              {(p) => <Textarea {...p} rows={2} maxLength={500} value={defaults.consentText} onChange={(e) => setDefaults({ ...defaults, consentText: e.target.value })} placeholder="Ex.: lista de clientes que pediram orçamento pelo site" />}
            </Field>
          </div>
        </div>
      </Card>
      {error != null && <InlineError>{(error as Error).message}</InlineError>}
      <div className="flex justify-between gap-2">
        <Button icon={<ChevronLeft className="size-4" aria-hidden />} onClick={onBack}>
          Voltar
        </Button>
        <Button type="submit" variant="primary" loading={loading}>
          Ver prévia
        </Button>
      </div>
    </form>
  )
}

type RowFilter = 'all' | 'ok' | 'error' | 'dup'

function PreviewStep({
  preview,
  skipDuplicates,
  setSkipDuplicates,
  loading,
  error,
  onBack,
  onCommit,
}: {
  preview: ImportPreviewResponse
  skipDuplicates: boolean
  setSkipDuplicates: (v: boolean) => void
  loading: boolean
  error: unknown
  onBack: () => void
  onCommit: () => void
}) {
  const [filter, setFilter] = useState<RowFilter>('all')
  const navigate = useNavigate()
  const { path } = useCrmConfig()
  const toSend = rowsToCommit(preview, skipDuplicates)
  const rows = preview.rows.filter((r) =>
    filter === 'all' ? true : filter === 'ok' ? r.ok && !r.duplicateOf : filter === 'error' ? r.errors.length > 0 : Boolean(r.duplicateOf),
  )
  const shown = rows.slice(0, 300)

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-3">
        {[
          { k: 'ok' as const, label: 'Válidas', n: preview.validCount, icon: <CheckCircle2 className="size-4 text-success" aria-hidden /> },
          { k: 'error' as const, label: 'Com erro', n: preview.invalidCount, icon: <XCircle className="size-4 text-danger" aria-hidden /> },
          { k: 'dup' as const, label: 'Duplicadas', n: preview.duplicateCount, icon: <Copy className="size-4 text-warning" aria-hidden /> },
        ].map((s) => (
          <button
            key={s.k}
            type="button"
            aria-pressed={filter === s.k}
            onClick={() => setFilter(filter === s.k ? 'all' : s.k)}
            className={cx('rounded-xl border bg-surface p-3 text-left shadow-subtle transition-colors sm:p-4', filter === s.k ? 'border-accent ring-2 ring-accent-soft' : 'border-line hover:border-line-strong')}
          >
            <span className="flex items-center gap-1.5 text-[13px] text-muted">
              {s.icon}
              {s.label}
            </span>
            <span className="tabular mt-1 block text-2xl font-semibold text-fg">{formatInt(s.n)}</span>
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="max-h-[440px] overflow-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Prévia das linhas do arquivo</caption>
            <thead className="sticky top-0 z-10 bg-surface">
              <tr className="border-b border-line text-[12px] text-muted">
                <th scope="col" className="py-2 pr-2 pl-4 font-medium">Linha</th>
                <th scope="col" className="px-2 py-2 font-medium">Situação</th>
                <th scope="col" className="px-2 py-2 font-medium">Nome</th>
                <th scope="col" className="hidden px-2 py-2 font-medium sm:table-cell">Telefone / e-mail</th>
                <th scope="col" className="py-2 pr-4 pl-2 font-medium">Detalhes</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.row} className="border-b border-line align-top last:border-0">
                  <td className="tabular py-2 pr-2 pl-4 text-[13px] text-muted">{r.row}</td>
                  <td className="px-2 py-2">
                    {r.errors.length ? <Badge tone="danger">Erro</Badge> : r.duplicateOf ? <Badge tone="warning">Duplicado</Badge> : <Badge tone="success">Ok</Badge>}
                  </td>
                  <td className="max-w-[180px] truncate px-2 py-2 text-fg">{r.data?.name || <span className="text-faint">—</span>}</td>
                  <td className="hidden max-w-[220px] truncate px-2 py-2 text-[13px] text-muted sm:table-cell">{r.data?.phone ? formatPhone(r.data.phone) : r.data?.email || '—'}</td>
                  <td className="py-2 pr-4 pl-2 text-[13px]">
                    {r.errors.length > 0 && <span className="text-danger">{r.errors.join(' ')}</span>}
                    {r.duplicateOf?.contactId && (
                      <span className="text-muted">
                        Já existe no CRM.{' '}
                        <button type="button" className="font-medium text-accent-text hover:underline" onClick={() => window.open(path(`contatos/${r.duplicateOf!.contactId}`), '_blank', 'noopener')}>
                          Ver contato
                        </button>
                      </span>
                    )}
                    {r.duplicateOf?.row !== undefined && <span className="text-muted">Repete a linha {r.duplicateOf.row} do arquivo.</span>}
                  </td>
                </tr>
              ))}
              {!shown.length && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-[13px] text-muted">
                    Nenhuma linha neste filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {rows.length > shown.length && <p className="border-t border-line px-4 py-2 text-[12px] text-muted">Mostrando 300 de {formatInt(rows.length)} linhas.</p>}
      </Card>

      {preview.duplicateCount > 0 && (
        <Checkbox
          label="Ignorar duplicados"
          description="Recomendado. Se desmarcar, quem já está no CRM pode ser recusado na importação."
          checked={skipDuplicates}
          onChange={(e) => setSkipDuplicates(e.target.checked)}
        />
      )}
      {preview.invalidCount > 0 && (
        <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning-soft px-3 py-2 text-[13px] text-warning">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          Linhas com erro não serão importadas. Corrija no arquivo e importe de novo, se quiser.
        </div>
      )}
      {error != null && <InlineError>{(error as Error).message}</InlineError>}
      <div className="flex flex-col-reverse justify-between gap-2 sm:flex-row">
        <Button icon={<ChevronLeft className="size-4" aria-hidden />} onClick={onBack}>
          Voltar ao mapeamento
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => navigate(path('contatos'))}>
            Cancelar
          </Button>
          <Button variant="primary" loading={loading} disabled={!toSend.length} onClick={onCommit}>
            {toSend.length ? `Importar ${formatInt(toSend.length)} ${toSend.length === 1 ? 'contato' : 'contatos'}` : 'Nada para importar'}
          </Button>
        </div>
      </div>
    </div>
  )
}
