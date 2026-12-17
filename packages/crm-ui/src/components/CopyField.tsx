import { Check, Copy } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from './ui'
import { cx } from '../lib/cx'

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* tenta o método antigo abaixo */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch {
    return false
  }
}

export function CopyButton({ text, label = 'Copiar', size = 'sm', className }: { text: string; label?: string; size?: 'sm' | 'md'; className?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  return (
    <Button
      size={size}
      className={className}
      icon={state === 'ok' ? <Check className="size-3.5 text-success" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      onClick={async () => {
        const ok = await copyText(text)
        setState(ok ? 'ok' : 'fail')
        window.setTimeout(() => setState('idle'), 2000)
      }}
    >
      <span aria-live="polite">{state === 'ok' ? 'Copiado' : state === 'fail' ? 'Selecione e copie' : label}</span>
    </Button>
  )
}

/** Texto somente leitura + botão copiar (links de convite, códigos). */
export function CopyField({ label, value, mono = true }: { label: string; value: string; mono?: boolean }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-fg">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          readOnly
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          className={cx('h-9 min-w-0 flex-1 rounded-lg border border-line-strong bg-sunken px-3 text-[13px] text-fg outline-none', mono && 'font-mono')}
        />
        <CopyButton text={value} size="md" />
      </div>
    </div>
  )
}
