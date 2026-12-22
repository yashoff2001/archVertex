import { Link } from 'react-router-dom'
import { useEffect, useId, useRef, useState } from 'react' 

/* ------------------------------------------------------------------ Button */

const buttonBase =
  'group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full ' +
  'font-medium tracking-[-0.01em] transition-[color,background-color,border-color,box-shadow,transform] ' +
  'duration-400 ease-out-expo active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45'

/* Surface and wash are kept apart. The wash is a real element painted between
   the button's background and its label, rather than a negatively-indexed
   pseudo-element inside an isolated stacking context (which could never paint),
   and the label colour lives on the surface alone, so a caller's `className`
   can no longer collide with it and render white-on-white. */
const variants = {
  primary: {
    surface: 'bg-ink-900 text-shell-50 shadow-soft hover:shadow-lift',
    wash: 'bg-clay-500',
  },
  secondary: {
    surface: 'bg-clay-500 text-shell-50 shadow-soft hover:shadow-lift',
    wash: 'bg-clay-600',
  },
  /* Paper pill, for dark photography and the ink CTA band. */
  invert: {
    surface: 'bg-shell-50 text-ink-900 shadow-soft hover:shadow-lift',
    wash: 'bg-clay-400',
  },
  outline: {
    surface: 'border border-ink-900/18 text-ink-900 hover:border-ink-900 hover:text-shell-50',
    wash: 'bg-ink-900',
  },
  /* Outline for dark backgrounds: fills with paper, flips the label to ink. */
  outlineLight: {
    surface: 'border border-shell-200/30 text-shell-50 hover:border-shell-50 hover:text-ink-900',
    wash: 'bg-shell-50',
  },
  ghost: {
    surface: 'text-ink-700 hover:text-ink-900',
    wash: 'bg-ink-900/6',
  },
}

const sizes = {
  sm: 'px-4 py-2 text-[0.8125rem]',
  md: 'px-6 py-3 text-sm',
  lg: 'px-7 py-3.5 text-[0.9375rem]',
}

export function Button({
  as, to, href, variant = 'primary', size = 'md', className = '', children, ...rest
}) {
  const v = variants[variant] ?? variants.primary
  const cls = `${buttonBase} ${v.surface} ${sizes[size]} ${className}`

  const inner = (
    <>
      <span
        aria-hidden
        className={`absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-out-expo group-hover/btn:scale-x-100 ${v.wash}`}
      />
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </>
  )

  if (to) return <Link to={to} className={cls} {...rest}>{inner}</Link>
  if (href) return <a href={href} className={cls} {...rest}>{inner}</a>
  const Tag = as ?? 'button'
  return <Tag className={cls} {...rest}>{inner}</Tag>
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
    <span className={`inline-flex items-center gap-2.5 label-xs text-ink-500 ${className}`}>
      <span aria-hidden className="h-1 w-1 rounded-full bg-clay-500" />
      {children}
    </span>
  )
}

export function SectionHeading({ eyebrow, title, lead, align = 'left', className = '' }) {
  const alignment = align === 'center' ? 'text-center items-center mx-auto' : 'items-start'
  return (
    <div className={`flex max-w-2xl flex-col gap-5 ${alignment} ${className}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="display text-[2.125rem] sm:text-[2.75rem] lg:text-[3.25rem]">{title}</h2>
      {lead && <p className="max-w-xl text-base leading-relaxed text-ink-500 sm:text-[1.0625rem]">{lead}</p>}
    </div>
  )
}

/* ---------------------------------------------------------------- Divider */

/** Hairline rule with a small accent tick at its left end. */
export function Rule({ className = '' }) {
  return (
    <div aria-hidden className={`flex items-center gap-3 ${className}`}>
      <span className="h-1 w-1 shrink-0 rounded-full bg-clay-500" />
      <span className="h-px flex-1 bg-ink-900/10" />
    </div>
  )
}

/* ------------------------------------------------------------ Async states */

export function Spinner({ label = 'Loading' }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-4 py-24 text-ink-500">
      <span aria-hidden className="relative flex h-8 w-8 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border border-ink-900/10 border-t-ink-900/70" />
        <span className="h-1 w-1 rounded-full bg-clay-500" />
      </span>
      <span className="label-xs">{label}</span>
    </div>
  )
}

export function ErrorState({ error, onRetry, className = '' }) {
  return (
    <div className={`rounded-3xl border hairline bg-shell-50 p-10 text-center shadow-soft ${className}`}>
      <span aria-hidden className="mx-auto mb-5 block h-8 w-px bg-clay-500" />
      <h3 className="display text-2xl">Something went wrong</h3>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-500">
        {error?.message ?? 'An unexpected error occurred.'}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function EmptyState({ title, children, className = '' }) {
  return (
    <div className={`rounded-3xl border border-dashed hairline bg-shell-50/50 p-14 text-center ${className}`}>
      <h3 className="display text-2xl">{title}</h3>
      {children && <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-500">{children}</p>}
    </div>
  )
}

/* -------------------------------------------------------------- Image card */

/** Image with a shimmering placeholder that clears once the file has loaded. */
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
      {!loaded && <span aria-hidden className="absolute inset-0 shimmer" />}
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`relative h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out-expo ${
          loaded ? 'opacity-100' : 'scale-[1.02] opacity-0'
        } ${imgClassName}`}
      />
    </div>
  )
}

/* ------------------------------------------------------------- Counter */

/**
 * Counts up to a numeric value the first time it scrolls into view.
 * Accepts display strings like "90+" or "100%" and keeps the affixes,
 * so the markup stays readable and the suffix never animates.
 */
export function Counter({ value, duration = 1600, className = '' }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(null)

  const match = String(value).match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/)
  const prefix = match?.[1] ?? ''
  const target = match ? Number(match[2]) : null
  const suffix = match?.[3] ?? ''
  const decimals = match?.[2].includes('.') ? match[2].split('.')[1].length : 0

  useEffect(() => {
    const node = ref.current
    if (!node || target === null) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced || !('IntersectionObserver' in window)) {
      setShown(target)
      return
    }

    let frame
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()

        const started = performance.now()
        const tick = (now) => {
          const t = Math.min(1, (now - started) / duration)
          // Ease-out so the number settles rather than stopping dead.
          const eased = 1 - Math.pow(1 - t, 3)
          setShown(target * eased)
          if (t < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.4 },
    )

    observer.observe(node)
    return () => {
      observer.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [target, duration])

  // Non-numeric values are rendered as given.
  if (target === null) return <span className={className}>{value}</span>

  return (
    <span ref={ref} className={className}>
      {/* The full value stays in the accessibility tree while the digits run. */}
      <span className="sr-only">{value}</span>
      <span aria-hidden>
        {prefix}
        {(shown ?? 0).toFixed(decimals)}
        {suffix}
      </span>
    </span>
  )
}

/* ------------------------------------------------------------ Graphics */

/**
 * Decorative drawing-board motif: a faint modular grid with a few heavier
 * setting-out lines over it. Sits behind content as texture, never in the
 * accessibility tree.
 */
export function Blueprint({ className = '', lines = true, tone = 'ink' }) {
  // Pattern ids must be unique: several Blueprints can be on one page, and
  // duplicate ids would make every instance resolve to the first one.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const fine = `bp-fine-${uid}`
  const coarse = `bp-coarse-${uid}`

  return (
    <svg
      aria-hidden
      // The tone sets the stroke colour via currentColor. It is applied
      // before `className` so a caller can still override it.
      className={`pointer-events-none absolute ${
        tone === 'light' ? 'text-shell-50' : 'text-ink-900'
      } ${className}`}
      viewBox="0 0 400 400"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={fine} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" stroke="currentColor" strokeWidth="0.5" opacity="0.18" />
        </pattern>
        <pattern id={coarse} width="100" height="100" patternUnits="userSpaceOnUse">
          <path d="M100 0H0V100" stroke="currentColor" strokeWidth="0.9" opacity="0.26" />
        </pattern>
      </defs>

      <rect width="400" height="400" fill={`url(#${fine})`} />
      <rect width="400" height="400" fill={`url(#${coarse})`} />

      {lines && (
        <g className="text-clay-500" stroke="currentColor" strokeWidth="1.1" opacity="0.5">
          {/* Setting-out lines and a radius, drawn on once in view. */}
          <circle cx="300" cy="100" r="62" className="draw" style={{ '--draw-len': 400 }} />
          <path d="M40 360 L200 200 L360 300" className="draw" style={{ '--draw-len': 500, '--draw-delay': '300ms' }} />
          <path d="M200 40 L200 360" className="draw" strokeDasharray="4 6" opacity="0.4" />
        </g>
      )}
    </svg>
  )
}

/**
 * A thin rule that draws itself in from the left once it enters the viewport.
 * Used to separate stacked rows on the inner pages.
 */
export function DrawRule({ className = '' }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || !('IntersectionObserver' in window)) {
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
      { threshold: 0.9 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <span
      ref={ref}
      aria-hidden
      data-visible={visible}
      className={`draw-rule block h-px w-full bg-ink-900/15 ${className}`}
    />
  )
}
