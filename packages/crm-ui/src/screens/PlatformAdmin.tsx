import type { CompanyCreateInput, CompanyCreateResponse } from '@gl12/crm-contract'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Building2, CheckCircle2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { keys } from '../api/hooks'
import { CompanyMark } from '../components/CompanyMark'
import { CopyField } from '../components/CopyField'
import { Button, Card, CardHeader, EmptyState, ErrorState, Field, InlineError, Input, PageHeader, Select, Skeleton } from '../components/ui'
import { useCrmConfig } from '../context/crm-context'
import { formatDate, formatDateTime, plural } from '../lib/format'
import { parseHex } from '../lib/theme'

const PLATFORM_COMPANIES_KEY = ['crm', 'platform', 'companies'] as const

/** Lista das empresas da plataforma (GET /platform/companies): marca, data de criação, membros e convites pendentes. */
function CompanyList() {
  const { client } = useCrmConfig()
  const list = useQuery({ queryKey: PLATFORM_COMPANIES_KEY, queryFn: async () => (await client.platform.listCompanies()).items })
  return (
    <Card as="section" className="mt-6 overflow-hidden">
      <CardHeader title="Empresas" description="Só o resumo de cada uma. Contatos e negócios ficam dentro de cada empresa." />
      {list.isPending ? (
        <div className="flex flex-col gap-2 p-4" aria-busy="true" aria-label="Carregando empresas">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : list.isError ? (
        <ErrorState error={list.error} onRetry={() => void list.refetch()} />
      ) : list.data.length === 0 ? (
        <EmptyState icon={<Building2 aria-hidden />} title="Nenhuma empresa criada ainda" description="A primeira que você criar aparece aqui." />
      ) : (
        <ul className="divide-y divide-line" aria-label="Empresas da plataforma">
          {list.data.map((c) => (
            <li key={c.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
              <CompanyMark branding={c.branding} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-fg">{c.branding.displayName || c.name}</p>
                <p className="text-[12px] text-muted">Criada em {formatDate(c.createdAt)}</p>
              </div>
              <div className="text-right text-[12px] text-muted">
                <p className="tabular">{c.memberCount === 0 ? 'Ninguém entrou ainda' : plural(c.memberCount, 'pessoa', 'pessoas')}</p>
                {c.pendingInvites > 0 && <p className="tabular text-warning">{plural(c.pendingInvites, 'convite pendente', 'convites pendentes')}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

const TEMPLATES: Array<{ value: CompanyCreateInput['pipelineTemplate']; label: string; hint: string }> = [
  { value: 'vendas', label: 'Vendas', hint: 'Funil de vendas consultivas, já com motivos de perda comuns. Tudo pode ser editado depois.' },
  { value: 'servicos', label: 'Serviços', hint: 'Para quem vende serviço, já com motivos de perda comuns. Tudo pode ser editado depois.' },
  { value: 'pedidos', label: 'Pedidos', hint: 'Para acompanhar pedidos, já com motivos de perda comuns (frete, estoque…). Tudo pode ser editado depois.' },
  { value: 'vazio', label: 'Em branco', hint: 'Só as etapas mínimas (aberta, ganho, perdido) e nenhum motivo de perda; a empresa monta o resto.' },
]

/** Administração da plataforma (edição universal): criar empresa e gerar o convite do primeiro admin. */
export function PlatformAdminScreen() {
  const { client, inviteUrl } = useCrmConfig()
  const qc = useQueryClient()
  const [name, setName] = useState('')
  const [color, setColor] = useState('#3B5BDB')
  const [logoUrl, setLogoUrl] = useState('')
  const [email, setEmail] = useState('')
  const [template, setTemplate] = useState<CompanyCreateInput['pipelineTemplate']>('vendas')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [created, setCreated] = useState<(CompanyCreateResponse & { name: string }) | null>(null)

  const create = useMutation({
    mutationFn: (input: CompanyCreateInput) => client.platform.createCompany(input),
    onSuccess: (res, input) => {
      setCreated({ ...res, name: input.name })
      void qc.invalidateQueries({ queryKey: keys.session })
      void qc.invalidateQueries({ queryKey: PLATFORM_COMPANIES_KEY })
    },
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = 'Informe o nome da empresa.'
    else if (name.trim().length > 120) errs.name = 'Use até 120 caracteres.'
    if (!parseHex(color)) errs.color = 'Use uma cor no formato #RRGGBB.'
    if (logoUrl.trim() && !/^https:\/\/\S+$/.test(logoUrl.trim())) errs.logoUrl = 'O link da logo precisa começar com https://'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Informe um e-mail válido.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    create.mutate({
      name: name.trim(),
      branding: { displayName: name.trim(), primaryColor: color.toUpperCase(), ...(logoUrl.trim() ? { logoUrl: logoUrl.trim() } : {}) },
      firstAdminEmail: email.trim().toLowerCase(),
      pipelineTemplate: template,
    })
  }

  const reset = () => {
    setCreated(null)
    setName('')
    setEmail('')
    setLogoUrl('')
    create.reset()
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageHeader title="Administração da plataforma" description="Crie a empresa de um cliente. Os dados de cada empresa ficam isolados." />
      {created ? (
        <Card className="p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-fg">Empresa “{created.name}” criada</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Copie o link abaixo e mande para <strong className="font-medium text-fg">{created.invite.email}</strong> pelo canal que preferir. O
                sistema não envia e-mail. O convite vale até {formatDateTime(created.invite.expiresAt)}.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-4">
            <CopyField label="Link de convite do primeiro administrador" value={inviteUrl(created.invite.code)} />
            <CopyField label="Código do convite" value={created.invite.code} />
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={reset} icon={<Building2 className="size-4" aria-hidden />}>
              Criar outra empresa
            </Button>
          </div>
        </Card>
      ) : (
        <Card as="section" className="p-5 sm:p-6">
          <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <Field label="Nome da empresa" required error={errors.name}>
              {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} autoComplete="organization" maxLength={120} />}
            </Field>
            <div className="grid gap-5 sm:grid-cols-[1fr_1.4fr]">
              <Field label="Cor da marca" error={errors.color} hint="Usada nos botões e destaques.">
                {(p) => (
                  <div className="flex gap-2">
                    <input type="color" aria-label="Escolher cor" value={parseHex(color) ? color : '#3B5BDB'} onChange={(e) => setColor(e.target.value)} className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-line-strong bg-surface p-1" />
                    <Input {...p} value={color} onChange={(e) => setColor(e.target.value)} className="font-mono uppercase" maxLength={7} />
                  </div>
                )}
              </Field>
              <Field label="Link da logo" optional error={errors.logoUrl} hint="Endereço https de uma imagem.">
                {(p) => <Input {...p} value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} inputMode="url" placeholder="https://" />}
              </Field>
            </div>
            <Field label="E-mail do primeiro administrador" required error={errors.email} hint="Ele recebe um link de convite (você copia e envia).">
              {(p) => <Input {...p} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />}
            </Field>
            <Field label="Modelo de funil" hint={TEMPLATES.find((t) => t.value === template)?.hint}>
              {(p) => (
                <Select {...p} value={template} onChange={(e) => setTemplate(e.target.value as CompanyCreateInput['pipelineTemplate'])}>
                  {TEMPLATES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            {name.trim() && parseHex(color) && (
              <div className="flex items-center gap-3 rounded-lg border border-line bg-sunken px-3 py-2.5">
                <CompanyMark branding={{ displayName: name, primaryColor: color, logoUrl: logoUrl || undefined }} />
                <span className="text-sm text-fg">Prévia: {name}</span>
              </div>
            )}
            {create.error && <InlineError>{(create.error as Error).message}</InlineError>}
            <div className="flex justify-end">
              <Button type="submit" variant="primary" loading={create.isPending}>
                Criar empresa e gerar convite
              </Button>
            </div>
          </form>
        </Card>
      )}
      <CompanyList />
    </div>
  )
}
