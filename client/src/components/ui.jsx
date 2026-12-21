import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'

/* ------------------------------------------------------------------ Button */

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide ' +
  'transition-all duration-300 ease-soft disabled:opacity-50 disabled:cursor-not-allowed'

const variants = {
  primary: 'bg-clay-500 text-shell-50 hover:bg-clay-600 shadow-sm hover:shadow-md',
  secondary: 'bg-ink-900 text-shell-50 hover:bg-ink-700',
  outline: 'border border-ink-900/20 text-ink-900 hover:border-clay-500 hover:text-clay-600 bg-transparent',
  ghost: 'text-ink-700 hover:text-clay-600 hover:bg-ink-900/5',
}

const sizes = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
}

export function Button({
  as, to, href, variant = 'primary', size = 'md', className = '', children, ...rest
}) {
  const cls = `${buttonBase} ${variants[variant]} ${sizes[size]} ${className}`
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>
  if (href) return <a href={href} className={cls} {...rest}>{children}</a>
  const Tag = as ?? 'button'
  return <Tag className={cls} {...rest}>{children}</Tag>
}

/* ----------------------------------------------------------------- Reveal */

/** Fades its children in once they scroll into view. */
export function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    if (!('IntersectionObserver' in window)) {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      data-visible={visible}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal ${className}`}
    >
      {children}
    </Tag>
  )
}

/* ---------------------------------------------------------- Section header */

export function Eyebrow({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-clay-600 ${className}`}>
      <span aria-hidden className="h-px w-6 bg-clay-500/50" />
      {children}
    </span>
  )
}

export function SectionHeading({ eyebrow, title, lead, align = 'left', className = '' }) {
  const alignment = align === 'center' ? 'text-center items-center mx-auto' : 'items-start'
  return (
    <div className={`flex max-w-2xl flex-col gap-5 ${alignment} ${className}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="text-3xl leading-[1.12] font-light sm:text-4xl lg:text-[2.75rem]">{title}</h2>
      {lead && <p className="text-base leading-relaxed text-ink-500 sm:text-lg">{lead}</p>}
    </div>
  )
}

/* ------------------------------------------------------------ Async states */

export function Spinner({ label = 'Loading' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-20 text-ink-500">
      <span
        aria-hidden
        className="h-5 w-5 animate-spin rounded-full border-2 border-ink-900/15 border-t-clay-500"
      />
      <span className="text-sm">{label}…</span>
    </div>
  )
}

export function ErrorState({ error, onRetry, className = '' }) {
  return (
    <div className={`rounded-3xl border border-clay-500/25 bg-clay-500/5 p-8 text-center ${className}`}>
      <h3 className="text-xl font-light">Something went wrong</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
        {error?.message ?? 'An unexpected error occurred.'}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function EmptyState({ title, children, className = '' }) {
  return (
    <div className={`rounded-3xl border border-dashed hairline bg-shell-50/60 p-12 text-center ${className}`}>
      <h3 className="text-lg font-light text-ink-900">{title}</h3>
      {children && <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">{children}</p>}
    </div>
  )
}

/* -------------------------------------------------------------- Image card */

/** Image with a warm placeholder tint that clears once the file has loaded. */
export function Figure({
  src,
  alt,
  className = '',
  imgClassName = '',
  ratio = 'aspect-[4/3]',
  priority = false,
  fill = false,
}) {
  const [loaded, setLoaded] = useState(false)
  const box = fill
    ? 'absolute inset-0 h-full w-full overflow-hidden bg-shell-300'
    : `relative overflow-hidden bg-shell-300 ${ratio}`

  return (
    <div className={`${box} ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity duration-700 ease-soft ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  )
}
