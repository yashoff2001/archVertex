/** Shared form controls and chrome for the admin area. */
import { useEffect, useState } from 'react'
import { Icon } from '../../components/Icon'

export const inputClass =
  'w-full rounded-lg border border-ink-900/12 bg-shell-50 px-3.5 py-2.5 text-sm text-ink-900 ' +
  'shadow-soft transition-[border-color,box-shadow] duration-300 ease-out-expo ' +
  'placeholder:text-ink-500/45 hover:border-ink-900/25 focus:border-ink-900 focus:outline-none'

export function AdminField({ label, as = 'input', hint, error, className = '', ...rest }) {
  const Tag = as
  const id = `f-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-xs font-medium uppercase tracking-[0.1em] text-ink-500">
        {label}
        {hint && <span className="ml-2 normal-case tracking-normal text-ink-500/70">{hint}</span>}
      </label>
      <Tag id={id} className={`${inputClass} ${error ? 'border-clay-500' : ''}`} {...rest} />
      {error && <p className="text-xs text-clay-600">{error}</p>}
    </div>
  )
}

export function AdminSelect({ label, options, className = '', ...rest }) {
  const id = `s-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-xs font-medium uppercase tracking-[0.1em] text-ink-500">
        {label}
      </label>
      <select id={id} className={inputClass} {...rest}>
        {options.map((o) => (
          <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
        ))}
      </select>
    </div>
  )
}

export function Toggle({ label, checked, onChange, description }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
          checked ? 'bg-olive-500' : 'bg-ink-900/20'
        }`}
      >
        <span
          className={`h-5 w-5 rounded-full bg-shell-50 shadow-sm transition-transform duration-200 ease-soft ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
      <span>
        <span className="block text-sm font-medium text-ink-900">{label}</span>
        {description && <span className="block text-xs text-ink-500">{description}</span>}
      </span>
    </label>
  )
}

export function AdminCard({ title, action, children, className = '' }) {
  return (
    <section className={`overflow-hidden rounded-2xl border hairline bg-shell-50 shadow-soft ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-4 border-b hairline px-6 py-4">
          {title && <h2 className="text-sm font-medium text-ink-900">{title}</h2>}
          {action}
        </header>
      )}
      <div className="p-6">{children}</div>
    </section>
  )
}

export function Badge({ tone = 'neutral', children }) {
  const tones = {
    neutral: 'bg-ink-900/8 text-ink-500',
    good: 'bg-olive-500/15 text-olive-600',
    warn: 'bg-clay-500/15 text-clay-600',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function Toast({ message, tone = 'good', onDismiss }) {
  if (!message) return null
  return (
    <div
      role="status"
      className={`fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full px-5 py-3 text-sm shadow-lift animate-[toastIn_0.5s_var(--ease-spring)_both] ${
        tone === 'good' ? 'bg-olive-600 text-shell-50' : 'bg-clay-600 text-shell-50'
      }`}
    >
      <Icon name={tone === 'good' ? 'check' : 'close'} className="h-4 w-4" strokeWidth={2} />
      {message}
      <button type="button" onClick={onDismiss} aria-label="Dismiss" className="ml-1 opacity-70 hover:opacity-100">
        <Icon name="close" className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
    </div>
  )
}

/** Inline confirm — avoids window.confirm, which blocks the page. */
export function ConfirmButton({ onConfirm, label = 'Delete', confirmLabel = 'Confirm?', pending = false }) {
  return <ConfirmInner onConfirm={onConfirm} label={label} confirmLabel={confirmLabel} pending={pending} />
}

function ConfirmInner({ onConfirm, label, confirmLabel, pending }) {
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(false), 4000)
    return () => clearTimeout(t)
  }, [armed])

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
        armed
          ? 'bg-clay-600 text-shell-50'
          : 'text-ink-500 hover:bg-clay-500/10 hover:text-clay-600'
      }`}
    >
      {armed ? confirmLabel : label}
    </button>
  )
}
