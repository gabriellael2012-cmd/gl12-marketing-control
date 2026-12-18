import { type Invite, type MemberListItem, ROLES, type Role } from '@gl12/crm-contract'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Link2, MailPlus, UserMinus, Users } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { keys, useCid, useInvalidateCompany, useMembers } from '../../api/hooks'
import { CopyButton, CopyField } from '../../components/CopyField'
import { ConfirmDialog } from '../../components/Dialog'
import { useToast } from '../../components/toast-context'
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, ErrorState, Field, InlineError, Input, Select, Skeleton } from '../../components/ui'
import { useCompany, useCrmConfig } from '../../context/crm-context'
import { formatDate, formatDateTime } from '../../lib/format'
import { memberLabel } from '../../lib/member'
import { can, ROLE_HINTS, ROLE_LABELS } from '../../lib/permissions'
import { useNow } from '../../lib/useNow'

export function TeamSettings() {
  const { role } = useCompany()
  return (
    <div className="flex flex-col gap-5">
      <MembersCard manage={can(role, 'members.manage')} />
      {can(role, 'members.manage') && <InvitesCard />}
    </div>
  )
}

/**
 * Admin/gestor recebem o membro completo. O atendente recebe só uid + nome + papel (contrato v1.6), sem e-mail:
 * vê a lista em modo leitura. Conta antiga sem nome aparece com o e-mail mascarado (emailHint).
 */
const hasRole = (m: MemberListItem): m is MemberListItem & { role: Role } => m.role !== undefined

function MembersCard({ manage }: { manage: boolean }) {
  const { client, user } = useCrmConfig()
  const members = useMembers()
  const toast = useToast()
  const invalidate = useInvalidateCompany()
  const [removing, setRemoving] = useState<MemberListItem | null>(null)
  const updateRole = useMutation({
    mutationFn: ({ uid, role }: { uid: string; role: Role }) => client.members.update(uid, { role }),
    onSuccess: () => {
      void invalidate('members')
      toast.success('Papel atualizado.')
    },
    onError: (e) => {
      toast.error((e as Error).message)
      void invalidate('members')
    },
  })
  const remove = useMutation({
    mutationFn: (uid: string) => client.members.remove(uid),
    onSuccess: () => {
      void invalidate('members')
      toast.success('Pessoa removida da empresa.')
      setRemoving(null)
    },
  })

  return (
    <Card>
      <CardHeader title="Membros" description={manage ? 'Quem tem acesso ao CRM desta empresa.' : 'Quem tem acesso ao CRM desta empresa. Só um administrador convida, muda papéis ou remove pessoas.'} />
      {members.isPending ? (
        <div className="p-5"><Skeleton className="h-24 w-full" /></div>
      ) : members.isError ? (
        <ErrorState error={members.error} onRetry={() => void members.refetch()} />
      ) : !members.data.length ? (
        <EmptyState icon={<Users aria-hidden />} title="Nenhum membro" />
      ) : (
        <ul className="divide-y divide-line">
          {members.data.filter(hasRole).map((m) => {
            const name = memberLabel(m, 'Membro')
            const isMe = m.uid === user.uid
            const details = [m.email, m.joinedAt ? `desde ${formatDate(m.joinedAt)}` : ''].filter(Boolean).join(' · ')
            return (
              <li key={m.uid} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap sm:px-5">
                <Avatar name={name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-fg">
                    {name} {isMe && <span className="font-normal text-muted">(você)</span>}
                  </p>
                  {details && <p className="truncate text-[12px] text-muted">{details}</p>}
                </div>
                {manage && isMe ? (
                  <Badge title="Você não pode mudar o próprio papel. Peça a outro administrador.">{ROLE_LABELS[m.role]}</Badge>
                ) : manage ? (
                  <div className="flex items-center gap-1">
                    <Select aria-label={`Papel de ${name}`} value={m.role} onChange={(e) => updateRole.mutate({ uid: m.uid, role: e.target.value as Role })} disabled={updateRole.isPending} className="w-36" title={ROLE_HINTS[m.role]}>
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </option>
                      ))}
                    </Select>
                    <Button size="sm" variant="ghost" icon={<UserMinus className="size-4" aria-hidden />} onClick={() => setRemoving(m)} aria-label={`Remover ${name}`}>
                      <span className="hidden sm:inline">Remover</span>
                    </Button>
                  </div>
                ) : (
                  <Badge>{ROLE_LABELS[m.role]}</Badge>
                )}
              </li>
            )
          })}
        </ul>
      )}
      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={() => removing && remove.mutate(removing.uid)}
        loading={remove.isPending}
        title="Remover da empresa?"
        confirmLabel="Remover acesso"
        description={
          <>
            {memberLabel(removing ?? undefined, 'Esta pessoa')} perde o acesso ao CRM desta empresa. Os contatos e negócios dele continuam, sem responsável alterado.
            {remove.error && <span className="mt-2 block text-danger">{(remove.error as Error).message}</span>}
          </>
        }
      />
    </Card>
  )
}

function InvitesCard() {
  const { client, inviteUrl } = useCrmConfig()
  const cid = useCid()
  const toast = useToast()
  const invalidate = useInvalidateCompany()
  const invites = useQuery({ queryKey: keys.invites(cid), queryFn: async () => (await client.invites.list()).items })
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('atendente')
  const [err, setErr] = useState<string | null>(null)
  const [created, setCreated] = useState<Invite | null>(null)
  const [revoking, setRevoking] = useState<Invite | null>(null)

  const create = useMutation({
    mutationFn: () => client.invites.create({ email: email.trim().toLowerCase(), role }),
    onSuccess: (inv) => {
      setCreated(inv)
      setEmail('')
      void invalidate('invites')
    },
  })
  const revoke = useMutation({
    mutationFn: (id: string) => client.invites.revoke(id),
    onSuccess: () => {
      void invalidate('invites')
      toast.success('Convite revogado.')
      setRevoking(null)
    },
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErr('Informe um e-mail válido.')
      return
    }
    setErr(null)
    create.mutate()
  }

  const now = useNow()
  const pending = (invites.data ?? []).filter((i) => !i.acceptedAt && !i.revoked && Date.parse(i.expiresAt) > now)
  const past = (invites.data ?? []).filter((i) => !pending.includes(i))

  return (
    <Card>
      <CardHeader title="Convites" description="O convite gera um link para você copiar e enviar. O sistema não manda e-mail. Vale 7 dias." />
      <form onSubmit={submit} noValidate className="grid gap-3 border-b border-line px-4 py-4 sm:grid-cols-[1fr_160px_auto] sm:items-start sm:px-5">
        <Field label="E-mail da pessoa" error={err ?? undefined}>
          {(p) => <Input {...p} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />}
        </Field>
        <Field label="Papel" hint={ROLE_HINTS[role]}>
          {(p) => (
            <Select {...p} value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Button type="submit" variant="primary" loading={create.isPending} icon={<MailPlus className="size-4" aria-hidden />} className="sm:mt-[26px]">
          Gerar convite
        </Button>
        {create.error && (
          <div className="sm:col-span-3">
            <InlineError>{(create.error as Error).message}</InlineError>
          </div>
        )}
      </form>
      {created && (
        <div className="flex flex-col gap-3 border-b border-line bg-accent-soft/40 px-4 py-4 sm:px-5" role="status">
          <p className="text-sm text-fg">
            Convite para <strong className="font-semibold">{created.email}</strong> ({ROLE_LABELS[created.role]}) criado. Copie e envie você mesmo:
          </p>
          <CopyField label="Link do convite" value={inviteUrl(created.code)} />
          <CopyField label="Código" value={created.code} />
        </div>
      )}
      {invites.isPending ? (
        <div className="p-5"><Skeleton className="h-16 w-full" /></div>
      ) : invites.isError ? (
        <ErrorState error={invites.error} onRetry={() => void invites.refetch()} />
      ) : !invites.data.length ? (
        <p className="px-4 py-4 text-[13px] text-muted sm:px-5">Nenhum convite criado ainda.</p>
      ) : (
        <ul className="divide-y divide-line">
          {[...pending, ...past].map((i) => {
            const state = i.acceptedAt ? 'Aceito' : i.revoked ? 'Revogado' : Date.parse(i.expiresAt) <= now ? 'Expirado' : 'Pendente'
            return (
              <li key={i.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap sm:px-5">
                <Link2 className="size-4 shrink-0 text-muted" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-fg">{i.email}</p>
                  <p className="text-[12px] text-muted">
                    {ROLE_LABELS[i.role]} · {state === 'Pendente' ? `expira ${formatDateTime(i.expiresAt)}` : state === 'Aceito' ? `aceito ${formatDateTime(i.acceptedAt)}` : state.toLowerCase()}
                  </p>
                </div>
                <Badge tone={state === 'Pendente' ? 'accent' : state === 'Aceito' ? 'success' : 'neutral'}>{state}</Badge>
                {state === 'Pendente' && (
                  <div className="flex gap-1">
                    <CopyButton text={inviteUrl(i.code)} label="Copiar link" />
                    <Button size="sm" variant="ghost" className="text-danger" onClick={() => setRevoking(i)}>
                      Revogar
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      <ConfirmDialog
        open={Boolean(revoking)}
        onClose={() => setRevoking(null)}
        onConfirm={() => revoking && revoke.mutate(revoking.id)}
        loading={revoke.isPending}
        title="Revogar convite?"
        confirmLabel="Revogar"
        description={
          <>
            O link enviado para {revoking?.email} deixa de funcionar.
            {revoke.error && <span className="mt-2 block text-danger">{(revoke.error as Error).message}</span>}
          </>
        }
      />
    </Card>
  )
}
