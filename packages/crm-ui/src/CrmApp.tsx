import { useQuery } from '@tanstack/react-query'
import { Building2, LogOut, ShieldAlert } from 'lucide-react'
import { type FormEvent, type ReactNode, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { CrmApiError } from './api/client'
import { keys } from './api/hooks'
import { Button, EmptyState, ErrorState, Field, Input, Skeleton } from './components/ui'
import { SessionProvider } from './context/CrmContext'
import { useCrmConfig, useSession } from './context/crm-context'
import { AppShell, BareLayout } from './layout/AppShell'
import { INVALID_INVITE_MESSAGE, inviteCodeFrom } from './lib/invite'
import { applyAccent } from './lib/theme'
import { AcceptInviteScreen } from './screens/AcceptInvite'
import { AuditScreen } from './screens/Audit'
import { CompanyPicker } from './screens/CompanyPicker'
import { ContactDetailScreen } from './screens/ContactDetail'
import { ContactsScreen } from './screens/Contacts'
import { DashboardScreen } from './screens/Dashboard'
import { ImportScreen } from './screens/Import'
import { NewContactScreen } from './screens/NewContact'
import { NotFoundScreen } from './screens/NotFound'
import { PipelineScreen } from './screens/Pipeline'
import { PlatformAdminScreen } from './screens/PlatformAdmin'
import { SettingsScreen } from './screens/Settings'
import { TodayScreen } from './screens/Today'
import { VerifyEmailScreen } from './screens/VerifyEmail'
import { RequireAction } from './screens/RequireAction'

/**
 * O CRM completo. Renderize dentro de <CrmProvider> e de um Router, numa rota com "/*"
 * (ex.: <Route path="/crm/*" element={<CrmApp />} />).
 */
export function CrmApp() {
  return (
    <Routes>
      <Route path="convite/:code" element={<AcceptInviteScreen />} />
      <Route path="*" element={<SessionGate />} />
    </Routes>
  )
}

function FullPageLoading() {
  return (
    <div className="flex min-h-dvh bg-bg" aria-busy="true" aria-label="Carregando o CRM">
      <div className="hidden w-60 shrink-0 flex-col gap-3 border-r border-line bg-sunken p-3 lg:flex">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-7 w-full" />
        ))}
      </div>
      <div className="flex-1 p-6 lg:p-8">
        <Skeleton className="mb-6 h-9 w-full max-w-md" />
        <Skeleton className="mb-3 h-7 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  )
}

function SessionGate() {
  const { client, signOut } = useCrmConfig()
  const session = useQuery({ queryKey: keys.session, queryFn: () => client.session(), staleTime: 5 * 60_000 })

  if (session.isPending) return <FullPageLoading />
  if (session.isError) {
    const err = session.error
    if (err instanceof CrmApiError && err.code === 'email_not_verified') return <VerifyEmailScreen />
    if (err instanceof CrmApiError && (err.status === 401 || err.status === 403)) {
      return (
        <BareLayout>
          <EmptyState
            icon={<ShieldAlert aria-hidden />}
            title={err.status === 401 ? 'Sua sessão expirou' : 'Seu acesso ao CRM ainda não foi liberado'}
            description={
              err.status === 401
                ? 'Entre de novo para continuar.'
                : `${err.message} Peça a um administrador um convite para a sua empresa.`
            }
            actions={
              <Button variant="primary" icon={<LogOut className="size-4" aria-hidden />} onClick={() => void signOut()}>
                {err.status === 401 ? 'Entrar de novo' : 'Sair'}
              </Button>
            }
          />
        </BareLayout>
      )
    }
    return (
      <BareLayout>
        <ErrorState error={err} onRetry={() => void session.refetch()} title="Não foi possível abrir o CRM" />
      </BareLayout>
    )
  }
  return (
    <SessionProvider session={session.data}>
      <CompanyRoutes />
    </SessionProvider>
  )
}

function AccentSync() {
  const { company } = useSession()
  const { theme } = useCrmConfig()
  const color = company?.branding.primaryColor
  useEffect(() => {
    if (color) applyAccent(color, theme.dark)
  }, [color, theme.dark])
  return null
}

function CompanyRoutes() {
  const { company, companies, session } = useSession()
  const { path } = useCrmConfig()
  return (
    <>
      <AccentSync />
      <Routes>
        <Route path="empresas" element={<BareLayout wide><CompanyPicker /></BareLayout>} />
        <Route
          path="plataforma"
          element={
            session.isPlatformAdmin ? (
              company ? (
                <AppShell>
                  <PlatformAdminScreen />
                </AppShell>
              ) : (
                <BareLayout wide>
                  <PlatformAdminScreen />
                </BareLayout>
              )
            ) : (
              <Navigate to={path()} replace />
            )
          }
        />
        <Route
          path="*"
          element={
            company ? (
              <AppShell>
                <ShellRoutes />
              </AppShell>
            ) : companies.length === 0 ? (
              <NoCompany />
            ) : (
              <BareLayout wide>
                <CompanyPicker />
              </BareLayout>
            )
          }
        />
      </Routes>
    </>
  )
}

function ShellRoutes() {
  return (
    <Routes>
      <Route index element={<TodayScreen />} />
      <Route path="painel" element={<DashboardScreen />} />
      <Route path="funil" element={<PipelineScreen />} />
      <Route path="contatos" element={<ContactsScreen />} />
      <Route path="contatos/novo" element={<NewContactScreen />} />
      <Route path="contatos/:id" element={<ContactDetailScreen />} />
      <Route path="importar" element={<RequireAction action="contact.import"><ImportScreen /></RequireAction>} />
      <Route path="configuracoes/*" element={<SettingsScreen />} />
      <Route path="auditoria" element={<RequireAction action="audit.view"><AuditScreen /></RequireAction>} />
      <Route path="*" element={<NotFoundScreen />} />
    </Routes>
  )
}


function NoCompany(): ReactNode {
  const { session } = useSession()
  const { path, signOut } = useCrmConfig()
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const c = inviteCodeFrom(code)
    if (c === null) {
      setError(INVALID_INVITE_MESSAGE)
      return
    }
    if (!c) {
      setError('Cole o código ou o link do convite.')
      return
    }
    navigate(path(`convite/${encodeURIComponent(c)}`))
  }
  return (
    <BareLayout>
      <EmptyState
        icon={<Building2 aria-hidden />}
        title="Você ainda não faz parte de nenhuma empresa"
        description={
          session.isPlatformAdmin
            ? 'Como administrador da plataforma, você pode criar a primeira empresa e convidar o administrador dela. Se recebeu um convite, cole o código abaixo.'
            : `Peça um convite ao administrador da empresa (para o e-mail ${session.user.email ?? 'com que você entrou'}) e cole aqui o código ou o link.`
        }
        actions={
          session.isPlatformAdmin ? (
            <Button variant="primary" onClick={() => navigate(path('plataforma'))}>
              Criar empresa
            </Button>
          ) : undefined
        }
      />
      <form onSubmit={submit} noValidate className="mx-auto mt-2 flex w-full max-w-md flex-col gap-2">
        <Field label="Código ou link do convite" error={error ?? undefined}>
          {(p) => (
            <div className="flex gap-2">
              <Input
                {...p}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value)
                  setError(null)
                }}
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 font-mono"
                placeholder="Ex.: ABCD-1234"
              />
              <Button type="submit" variant={session.isPlatformAdmin ? 'secondary' : 'primary'}>
                Usar convite
              </Button>
            </div>
          )}
        </Field>
        <Button variant="ghost" size="sm" className="self-center" icon={<LogOut className="size-4" aria-hidden />} onClick={() => void signOut()}>
          Sair e entrar com outro e-mail
        </Button>
      </form>
    </BareLayout>
  )
}
