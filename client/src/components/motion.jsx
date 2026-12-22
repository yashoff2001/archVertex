/**
 * Motion components.
 *
 * Two engines, split by what each is good at:
 *
 *   anime.js  — timelines, text splitting, SVG drawing, scroll-scrubbed
 *               parallax and ambient loops. Imperative, frame-accurate.
 *   Motion    — React-shaped motion: enter/exit, shared-layout transitions
 *               (`layoutId`), gesture springs and scroll-linked values.
 *
 * Anything that reacts to React state lives here; anything sequenced or
 * scrubbed lives in lib/motion.js.
 */
import { useEffect, useRef } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { marquee, revealLines } from '../lib/motion'

/* ---------------------------------------------------------- Split heading */

/**
 * A heading whose lines lift out from behind a mask. `whenInView` holds
 * the reveal until it is scrolled to; above-the-fold headings play at once.
 */
export function SplitHeading({
  as: Tag = 'h2',
  children,
  delay = 0,
  gap = 90,
  whenInView = false,
  className = '',
}) {
  const ref = useRef(null)

  useEffect(
    () => revealLines(ref.current, { delay, gap, onScroll: whenInView }),
    [delay, gap, whenInView, children],
  )

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}

/* ----------------------------------------------------------------- Magnetic */

/**
 * Pulls its child a little way towards the pointer, then springs back.
 * Used on the primary calls to action, so they feel picked up rather
 * than merely hovered.
 */
export function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const config = { stiffness: 220, damping: 18, mass: 0.6 }
  const springX = useSpring(x, config)
  const springY = useSpring(y, config)

  if (reduced) return <span className={className}>{children}</span>

  const onPointerMove = (event) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return
    x.set((event.clientX - (box.left + box.width / 2)) * strength)
    y.set((event.clientY - (box.top + box.height / 2)) * strength)
  }

  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.span
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      style={{ x: springX, y: springY, display: 'inline-flex' }}
      className={className}
    >
      {children}
    </motion.span>
  )
}

/* ------------------------------------------------------------------ Marquee */

/**
 * Edge-to-edge ticker. Children are rendered twice so the loop is
 * seamless; the copy is hidden from screen readers.
 */
export function Marquee({ items, reverse = false, duration = 34000, className = '' }) {
  const ref = useRef(null)

  useEffect(() => marquee(ref.current, { duration, reverse }), [duration, reverse])

  const run = (hidden) =>
    items.map((item, i) => (
      <span key={`${item}-${i}`} aria-hidden={hidden || undefined} className="flex items-center gap-10">
        <span className="whitespace-nowrap">{item}</span>
        <span aria-hidden className="h-1 w-1 shrink-0 rounded-full bg-clay-500" />
      </span>
    ))

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Both edges fade out, so the band reads as continuous. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-shell-100 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-shell-100 to-transparent"
      />
      <div ref={ref} className="flex w-max items-center gap-10 py-5">
        {run(false)}
        {run(true)}
      </div>
    </div>
  )
}

export { AnimatePresence, motion }
