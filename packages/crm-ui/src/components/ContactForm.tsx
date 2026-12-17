import { CHANNEL_LABELS, CHANNELS, type Channel, type ContactInput } from '@gl12/crm-contract'
import { ChevronRight } from 'lucide-react'
import { type FormEvent, type ReactNode, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CrmApiError } from '../api/client'
import { useContentSources, useMembers, useSettings } from '../api/hooks'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { can } from '../lib/permissions'
import { type ContactFormValues, type FieldErrors, mapServerFields, toContactInput, validateContact } from '../lib/validation'
import { TagInput } from './TagInput'
import { Button, Field, InlineError, Input, Select, Textarea } from './ui'
import { cx } from '../lib/cx'
import { memberLabel } from '../lib/member'

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-x-8 gap-y-4 border-t border-line pt-6 first:border-t-0 first:pt-0 md:grid-cols-[220px_1fr]">
      <legend className="contents">
        <span className="block">
          <span className="block text-sm font-semibold text-fg">{title}</span>
          {description && <span className="mt-1 block text-[13px] leading-relaxed text-muted">{description}</span>}
        </span>
      </legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}

const FIELD_ORDER: Array<keyof FieldErrors> = ['name', 'phone', 'email', 'instagram', 'companyName', 'jobTitle', 'city', 'channel', 'contentSourceId', 'tags', 'consent', 'consentText']

/**
 * Formulário de contato (criar e editar). Validação igual à do servidor; erros do servidor
 * (400 com `fields`, 409 de duplicado) aparecem nos campos / com link para o contato existente.
 */
export function ContactForm({
  initial,
  mode,
  onSubmit,
  onCancel,
  submitting,
  serverError,
}: {
  initial: ContactFormValues
  mode: 'create' | 'edit'
  onSubmit: (input: ContactInput) => void
  onCancel?: () => void
  submitting?: boolean
  serverError?: unknown
}) {
  const { role } = useCompany()
  const { user, path } = useCrmConfig()
  const sources = useContentSources()
  const settings = useSettings()
  const members = useMembers()
  const [v, setV] = useState<ContactFormValues>(initial)
  const [attempted, setAttempted] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  const clientErrors = attempted ? validateContact(v) : {}
  const serverFields = serverError instanceof CrmApiError ? mapServerFields(serverError.fields) : {}
  const errors: FieldErrors = { ...serverFields, ...clientErrors }
  const set = <K extends keyof ContactFormValues>(k: K, val: ContactFormValues[K]) => setV((prev) => ({ ...prev, [k]: val }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setAttempted(true)
    const errs = validateContact(v)
    const first = FIELD_ORDER.find((k) => errs[k])
    if (first) {
      window.setTimeout(() => {
        const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] select, [data-field="${first}"] textarea`)
        el?.focus()
      }, 0)
      return
    }
    onSubmit(toContactInput(v))
  }

  const canAssign = can(role, 'contact.assign')
  const activeSources = (sources.data ?? []).filter((s) => s.active || s.id === v.contentSourceId)
  const dup = serverError instanceof CrmApiError && serverError.isDuplicate ? serverError : null

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-6" aria-label={mode === 'create' ? 'Novo contato' : 'Editar contato'}>
      <Section title="Quem é" description="Só o nome é obrigatório aqui.">
        <div data-field="name" className="sm:col-span-2">
          <Field label="Nome" required error={errors.name}>
            {(p) => <Input {...p} value={v.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" maxLength={120} autoFocus={mode === 'create'} />}
          </Field>
        </div>
        <div data-field="companyName">
          <Field label="Empresa" optional error={errors.companyName}>
            {(p) => <Input {...p} value={v.companyName} onChange={(e) => set('companyName', e.target.value)} autoComplete="organization" />}
          </Field>
        </div>
        <div data-field="jobTitle">
          <Field label="Cargo" optional error={errors.jobTitle}>
            {(p) => <Input {...p} value={v.jobTitle} onChange={(e) => set('jobTitle', e.target.value)} autoComplete="organization-title" />}
          </Field>
        </div>
        <div data-field="city">
          <Field label="Cidade" optional error={errors.city}>
            {(p) => <Input {...p} value={v.city} onChange={(e) => set('city', e.target.value)} autoComplete="address-level2" />}
          </Field>
        </div>
      </Section>

      <Section title="Como falar" description="Telefone com DDD; o 55 do Brasil é colocado sozinho.">
        <div data-field="phone">
          <Field label="Telefone / WhatsApp" optional error={errors.phone}>
            {(p) => <Input {...p} type="tel" inputMode="tel" value={v.phone} onChange={(e) => set('phone', e.target.value)} placeholder="(11) 91234-5678" autoComplete="tel" />}
          </Field>
        </div>
        <div data-field="email">
          <Field label="E-mail" optional error={errors.email}>
            {(p) => <Input {...p} type="email" inputMode="email" value={v.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" />}
          </Field>
        </div>
        <div data-field="instagram">
          <Field label="Instagram" optional error={errors.instagram}>
            {(p) => (
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted">@</span>
                <Input {...p} value={v.instagram.replace(/^@/, '')} onChange={(e) => set('instagram', e.target.value)} className="pl-7" autoCapitalize="none" spellCheck={false} />
              </div>
            )}
          </Field>
        </div>
      </Section>

      <Section title="De onde veio" description="O canal é obrigatório. A origem de conteúdo mostra qual vídeo ou post trouxe o contato.">
        <div data-field="channel" className="sm:col-span-2">
          <fieldset aria-describedby={errors.channel ? 'channel-err' : undefined}>
            <legend className="mb-1.5 text-[13px] font-medium text-fg">
              Canal de origem<span className="ml-0.5 text-danger" aria-hidden>*</span>
            </legend>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Canal de origem" aria-required="true">
              {CHANNELS.map((c: Channel) => (
                <label
                  key={c}
                  className={cx(
                    'inline-flex h-8 cursor-pointer items-center rounded-lg border px-3 text-[13px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--crm-ring)]',
                    v.channel === c ? 'border-accent bg-accent-soft text-accent-text' : 'border-line-strong bg-surface text-fg hover:bg-hover',
                  )}
                >
                  <input type="radio" name="channel" value={c} checked={v.channel === c} onChange={() => set('channel', c)} className="sr-only" />
                  {CHANNEL_LABELS[c]}
                </label>
              ))}
            </div>
            {errors.channel && (
              <p id="channel-err" role="alert" className="mt-1.5 text-[13px] text-danger">
                {errors.channel}
              </p>
            )}
          </fieldset>
        </div>
        <div data-field="contentSourceId">
          <Field label="Origem de conteúdo" optional hint={sources.data && !sources.data.length ? 'Nenhuma origem cadastrada ainda (Configurações → Origens).' : 'Vídeo, post ou anúncio de onde veio.'}>
            {(p) => (
              <Select {...p} value={v.contentSourceId} onChange={(e) => set('contentSourceId', e.target.value)} disabled={sources.isPending}>
                <option value="">Não sei</option>
                {activeSources.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <div data-field="tags">
          <Field label="Etiquetas" optional error={errors.tags}>
            {(p) => <TagInput id={p.id} describedBy={p['aria-describedby']} invalid={p.invalid} value={v.tags} onChange={(t) => set('tags', t)} suggestions={settings.data?.tags ?? []} />}
          </Field>
        </div>
        <div data-field="ownerId">
          <Field label="Responsável">
            {(p) => (
              <Select {...p} value={v.ownerId} onChange={(e) => set('ownerId', e.target.value)}>
                <option value="">Sem responsável</option>
                <option value={user.uid}>Você</option>
                {canAssign &&
                  (members.data ?? [])
                    .filter((m) => m.uid !== user.uid)
                    .map((m) => (
                      <option key={m.uid} value={m.uid}>
                        {memberLabel(m, 'Membro')}
                      </option>
                    ))}
                {v.ownerId && v.ownerId !== user.uid && !(members.data ?? []).some((m) => m.uid === v.ownerId) && <option value={v.ownerId}>Outro membro</option>}
              </Select>
            )}
          </Field>
        </div>
      </Section>

      <Section title="Consentimento" description="Obrigatório (LGPD): registre se a pessoa autorizou contato comercial e como isso foi obtido.">
        <div data-field="consent" className="sm:col-span-2">
          <fieldset>
            <legend className="mb-1.5 text-[13px] font-medium text-fg">
              A pessoa autorizou receber contato comercial?<span className="ml-0.5 text-danger" aria-hidden>*</span>
            </legend>
            <div className="flex gap-2" role="radiogroup" aria-label="Autorização de contato comercial">
              {[
                { val: true, label: 'Sim, autorizou' },
                { val: false, label: 'Não autorizou' },
              ].map((o) => (
                <label
                  key={String(o.val)}
                  className={cx(
                    'inline-flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg border px-3 text-[13px] font-medium transition-colors sm:flex-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--crm-ring)]',
                    v.consentGiven === o.val ? 'border-accent bg-accent-soft text-accent-text' : 'border-line-strong bg-surface text-fg hover:bg-hover',
                  )}
                >
                  <input type="radio" name="consentGiven" checked={v.consentGiven === o.val} onChange={() => set('consentGiven', o.val)} className="sr-only" />
                  {o.label}
                </label>
              ))}
            </div>
            {errors.consent && (
              <p role="alert" className="mt-1.5 text-[13px] text-danger">
                {errors.consent}
              </p>
            )}
          </fieldset>
        </div>
        <div data-field="consentText" className="sm:col-span-2">
          <Field label="Como / onde foi obtido" required error={errors.consentText} hint="Ex.: pediu orçamento pelo direct do Instagram em 10/12.">
            {(p) => <Textarea {...p} value={v.consentText} onChange={(e) => set('consentText', e.target.value)} maxLength={500} rows={2} />}
          </Field>
        </div>
      </Section>

      {serverError != null && (
        <InlineError>
          <span>{(serverError as Error).message}</span>
          {dup && (
            <Link to={path(`contatos/${dup.duplicateOf}`)} className="ml-2 inline-flex items-center gap-1 font-semibold underline underline-offset-2">
              Abrir o contato existente
              <ChevronRight className="size-3.5" aria-hidden />
            </Link>
          )}
        </InlineError>
      )}

      <div className="sticky bottom-16 z-10 -mx-4 flex justify-end gap-2 border-t border-line bg-bg/90 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none lg:bottom-0">
        {onCancel && (
          <Button onClick={onCancel} disabled={submitting}>
            Cancelar
          </Button>
        )}
        <Button type="submit" variant="primary" loading={submitting}>
          {mode === 'create' ? 'Salvar contato' : 'Salvar alterações'}
        </Button>
      </div>
    </form>
  )
}
