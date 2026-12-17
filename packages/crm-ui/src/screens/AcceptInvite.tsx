import { displayNameProblem, DISPLAY_NAME_MAX, normalizeDisplayName, type InvitePreview } from '@gl12/crm-contract'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { MailCheck } from 'lucide-react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CrmApiError } from '../api/client'
import { keys } from '../api/hooks'
import { CompanyMark, type CrmBranding } from '../components/CompanyMark'
import { Button, Card, ErrorState, Field, InlineError, Input, Skeleton } from '../components/ui'
import { lastCompanyKey, useCrmConfig } from '../context/crm-context'
import { BareLayout } from '../layout/AppShell'
import { formatDateTime } from '../lib/format'
import { ROLE_HINTS, ROLE_LABELS } from '../lib/permissions'
import { storage } from '../lib/storage'
import { accentVars } from '../lib/theme'
import { VerifyEmailScreen } from './VerifyEmail'

/** Mensagem para cada situação em que o convite não pode ser aceito agora. */
function blockedText(p: InvitePreview, email: string | null): string | null {
  if (p.status === 'accepted') return 'Este convite já foi usado. Se foi você, é só abrir o CRM. Se não foi, peça um convite novo ao administrador.'
  if (p.status === 'revoked') return 'Este convite foi cancelado pelo administrador. Peça um novo, se ainda precisar de acesso.'
  if (p.status === 'expired') return 'Este convite venceu (ele vale 7 dias). Peça um novo ao administrador.'
  if (p.blocker === 'other_email')
    return `Você entrou como ${email ?? 'outro e-mail'}, mas o convite é para ${p.emailHint}. Saia e entre com a conta desse e-mail.`
  if (p.blocker === 'email_not_verified')
    return 'Seu e-mail ainda não foi confirmado, e o convite só pode ser aceito com e-mail confirmado. Fale com quem mandou o convite.'
  if (p.blocker === 'already_member') return 'Você já faz parte desta empresa. Não precisa aceitar de novo.'
  return null
}

/** Aceitar convite (/convite/:code). Mostra antes de quem é o convite (empresa, papel, validade) e só então aceita. */
export function AcceptInviteScreen() {
  const { code = '' } = useParams()
  const { client, user, path, edition, signOut, brandingFor, theme } = useCrmConfig()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const preview = useQuery({ queryKey: ['crm', 'invite', code], queryFn: () => client.invites.preview(code), enabled: Boolean(code), retry: false })
  // "Seu nome" (obrigatório): vira o nome da pessoa na equipe e no login (quem criou a conta agora já o informou)
  const [name, setName] = useState(user.displayName ?? '')
  const [nameError, setNameError] = useState<string | null>(null)
  const accept = useMutation({
    mutationFn: () => client.invites.accept(code, { displayName: normalizeDisplayName(name) }),
    onSuccess: async (res) => {
      storage.set(lastCompanyKey(edition, user.uid), res.companyId)
      await qc.invalidateQueries({ queryKey: keys.session })
    },
  })

  const p = preview.data
  const branding: CrmBranding | null = p
    ? brandingFor
      ? brandingFor({ id: p.companyId, name: p.companyName, role: p.role, branding: p.branding })
      : p.branding
    : null
  // os botões desta tela já usam a cor da empresa que convidou
  const accent = branding ? (accentVars(branding.primaryColor, theme.dark) as CSSProperties) : undefined

  const err = accept.error
  const errText =
    err instanceof CrmApiError && err.status === 410
      ? `${err.message} Peça um convite novo ao administrador.`
      : err instanceof CrmApiError && err.status === 403
        ? `${err.message} O convite precisa ser aceito com o mesmo e-mail para o qual foi criado.`
        : err
          ? (err as Error).message
          : null

  // Conta com e-mail ainda não confirmado: o servidor recusa tudo até confirmar (v1.3).
  if (preview.error instanceof CrmApiError && preview.error.code === 'email_not_verified') return <VerifyEmailScreen />

  let body: ReactNode
  if (preview.isPending) {
    body = (
      <div className="flex flex-col gap-3" aria-busy="true" aria-label="Carregando o convite">
        <Skeleton className="size-12 rounded-xl" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-24 w-full" />
      </div>
    )
  } else if (preview.isError) {
    const notFound = preview.error instanceof CrmApiError && preview.error.status === 404
    body = notFound ? (
      <>
        <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent-text">
          <MailCheck className="size-5" aria-hidden />
        </div>
        <h1 className="text-lg font-semibold text-fg">Convite não encontrado</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted">Confira se o link foi copiado inteiro. Se estiver certo, peça um convite novo ao administrador.</p>
        <Button className="mt-6 w-full" onClick={() => void signOut()}>
          Usar outra conta
        </Button>
      </>
    ) : (
      <ErrorState error={preview.error} onRetry={() => void preview.refetch()} title="Não foi possível abrir o convite" />
    )
  } else if (accept.isSuccess && p && branding) {
    body = (
      <>
        <CompanyMark branding={branding} size="lg" />
        <h1 className="mt-4 text-lg font-semibold text-fg">Convite aceito</h1>
        <p className="mt-1 text-sm text-muted">Agora você tem acesso ao CRM de {branding.displayName}.</p>
        <p className="mt-1 text-sm text-muted">Seu papel: {ROLE_LABELS[accept.data.role]}.</p>
        <Button variant="primary" className="mt-6 w-full" onClick={() => navigate(path(), { replace: true })}>
          Abrir o CRM
        </Button>
      </>
    )
  } else if (p && branding) {
    const blocked = blockedText(p, user.email)
    const canAccept = !blocked
    body = (
      <>
        <CompanyMark branding={branding} size="lg" />
        <h1 className="mt-4 text-lg font-semibold text-fg">{branding.displayName} convidou você</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Confira os dados antes de aceitar. Você está usando a conta <strong className="font-medium text-fg">{user.email}</strong>.
        </p>
        <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-lg border border-line bg-sunken px-4 py-3 text-[13px]">
          <dt className="text-muted">Empresa</dt>
          <dd className="font-medium text-fg">{p.companyName}</dd>
          <dt className="text-muted">Papel</dt>
          <dd className="text-fg">
            {ROLE_LABELS[p.role]}
            <span className="block text-[12px] text-muted">{ROLE_HINTS[p.role]}</span>
          </dd>
          <dt className="text-muted">Para o e-mail</dt>
          <dd className="font-mono text-fg">{p.emailHint}</dd>
          <dt className="text-muted">Vale até</dt>
          <dd className="text-fg">{formatDateTime(p.expiresAt)}</dd>
        </dl>
        {canAccept && (
          <div className="mt-4">
            <Field label="Seu nome" required error={nameError ?? undefined} hint="É assim que a equipe vai ver você no CRM.">
              {(fp) => <Input {...fp} autoComplete="name" maxLength={DISPLAY_NAME_MAX + 20} value={name} onChange={(e) => { setName(e.target.value); setNameError(null) }} />}
            </Field>
          </div>
        )}
        {blocked && (
          <div className="mt-4">
            <InlineError>{blocked}</InlineError>
          </div>
        )}
        {errText && (
          <div className="mt-4">
            <InlineError>{errText}</InlineError>
          </div>
        )}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
          {canAccept ? (
            <Button variant="primary" className="sm:flex-1" loading={accept.isPending}
              onClick={() => {
                const problem = displayNameProblem(name)
                setNameError(problem)
                if (!problem) accept.mutate()
              }}
            >
              Aceitar convite
            </Button>
          ) : p.blocker === 'already_member' || p.status === 'accepted' ? (
            <Button variant="primary" className="sm:flex-1" onClick={() => navigate(path(), { replace: true })}>
              Abrir o CRM
            </Button>
          ) : null}
          <Button className="sm:flex-1" onClick={() => void signOut()}>
            Usar outra conta
          </Button>
        </div>
      </>
    )
  }

  return (
    <BareLayout>
      <div style={accent}>
        <Card className="overflow-hidden">
          {branding && <div aria-hidden className="h-1.5" style={{ background: branding.primaryColor }} data-testid="invite-brand-bar" />}
          <div className="p-6 sm:p-8">{body}</div>
        </Card>
      </div>
    </BareLayout>
  )
}
