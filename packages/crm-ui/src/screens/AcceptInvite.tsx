import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MailCheck } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { CrmApiError } from '../api/client'
import { keys } from '../api/hooks'
import { Button, Card, InlineError } from '../components/ui'
import { lastCompanyKey, useCrmConfig } from '../context/CrmContext'
import { BareLayout } from '../layout/AppShell'
import { ROLE_LABELS } from '../lib/permissions'
import { storage } from '../lib/storage'

/** Aceitar convite (/convite/:code). Precisa estar logado com o mesmo e-mail do convite. */
export function AcceptInviteScreen() {
  const { code = '' } = useParams()
  const { client, user, path, edition, signOut } = useCrmConfig()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const accept = useMutation({
    mutationFn: () => client.invites.accept(code),
    onSuccess: async (res) => {
      storage.set(lastCompanyKey(edition, user.uid), res.companyId)
      await qc.invalidateQueries({ queryKey: keys.session })
    },
  })

  const err = accept.error
  const errText =
    err instanceof CrmApiError && err.status === 404
      ? 'Convite não encontrado. Ele pode ter expirado (vale 7 dias), sido revogado ou já usado. Peça um novo ao administrador.'
      : err instanceof CrmApiError && err.status === 403
        ? `${err.message} O convite precisa ser aceito com o mesmo e-mail para o qual foi criado.`
        : err
          ? (err as Error).message
          : null

  return (
    <BareLayout>
      <Card className="p-6 sm:p-8">
        <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent-text">
          <MailCheck className="size-5" aria-hidden />
        </div>
        {accept.isSuccess ? (
          <>
            <h1 className="text-lg font-semibold text-fg">Pronto, você entrou na empresa</h1>
            <p className="mt-1 text-sm text-muted">Seu papel: {ROLE_LABELS[accept.data.role]}.</p>
            <Button variant="primary" className="mt-6 w-full" onClick={() => navigate(path(), { replace: true })}>
              Abrir o CRM
            </Button>
          </>
        ) : (
          <>
            <h1 className="text-lg font-semibold text-fg">Aceitar convite</h1>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Você está entrando como <strong className="font-medium text-fg">{user.email}</strong>. O convite só funciona com o e-mail para o qual
              foi criado.
            </p>
            <dl className="mt-5 rounded-lg border border-line bg-sunken px-3 py-2 text-[13px]">
              <dt className="text-muted">Código do convite</dt>
              <dd className="font-mono text-fg">{code}</dd>
            </dl>
            {errText && (
              <div className="mt-4">
                <InlineError>{errText}</InlineError>
              </div>
            )}
            <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
              <Button variant="primary" className="sm:flex-1" loading={accept.isPending} onClick={() => accept.mutate()} disabled={!code}>
                Aceitar convite
              </Button>
              <Button className="sm:flex-1" onClick={() => void signOut()}>
                Usar outra conta
              </Button>
            </div>
          </>
        )}
      </Card>
    </BareLayout>
  )
}
