import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react'
import { Icon } from './Icon'

/**
 * The projects as an index rather than a wall of cards: one typographic
 * row per project, with the photograph carried on the pointer.
 *
 * On touch and under reduced motion the preview never appears, so the
 * list degrades to a plain, fully usable set of links.
 */
export function ProjectIndex({ projects, onDark = false }) {
  const [hovered, setHovered] = useState(null)
  // The preview only appears once a pointer has actually been over the
  // list, so a keyboard user focusing a row never summons a stray image.
  const [tracking, setTracking] = useState(false)
  const reduced = useReducedMotion()
  const listRef = useRef(null)

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const config = { stiffness: 260, damping: 28, mass: 0.6 }
  const previewX = useSpring(x, config)
  const previewY = useSpring(y, config)

  const track = (event) => {
    if (reduced || event.pointerType === 'touch') return
    x.set(event.clientX)
    y.set(event.clientY)
    if (!tracking) {
      // Place it under the pointer rather than letting it fly in from
      // the top-left corner on the first frame.
      previewX.jump(event.clientX)
      previewY.jump(event.clientY)
      setTracking(true)
    }
  }

  const leave = () => {
    setHovered(null)
    setTracking(false)
  }

  const active = hovered !== null && tracking ? projects[hovered] : null

  const tone = onDark
    ? {
        row: 'border-shell-200/15',
        idle: 'text-shell-200/55',
        title: 'text-shell-50',
        meta: 'text-shell-200/50',
      }
    : {
        row: 'hairline',
        idle: 'text-ink-500',
        title: 'text-ink-900',
        meta: 'text-ink-500',
      }

  return (
    <>
      <ol ref={listRef} onPointerMove={track} onPointerLeave={leave}>
        {projects.map((project, i) => (
          <li key={project.id}>
            <Link
              to={`/projects/${project.slug}`}
              onPointerEnter={(e) => e.pointerType !== 'touch' && setHovered(i)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              className={`group relative flex items-baseline gap-5 border-t py-7 sm:gap-8 sm:py-9 ${tone.row}`}
            >
              {/* Ink wash that opens from the left while the row is held. */}
              <motion.span
                aria-hidden
                initial={false}
                animate={{ scaleX: hovered === i ? 1 : 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className={`pointer-events-none absolute inset-x-0 -inset-y-px origin-left ${
                  onDark ? 'bg-shell-50/[0.06]' : 'bg-ink-900/[0.035]'
                }`}
              />

              <span className={`relative w-8 shrink-0 label-xs ${tone.idle}`}>
                {String(i + 1).padStart(2, '0')}
              </span>

              <motion.span
                className="relative min-w-0 flex-1"
                animate={{ x: hovered === i && !reduced ? 14 : 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              >
                <h3 className={`display text-[1.75rem] sm:text-[2.5rem] lg:text-[3rem] ${tone.title}`}>
                  {project.title}
                </h3>
              </motion.span>

              <span className={`relative hidden w-36 shrink-0 truncate text-right label-xs sm:block ${tone.meta}`}>
                {project.category}
              </span>
              <span className={`relative hidden w-44 shrink-0 truncate text-right label-xs md:block ${tone.meta}`}>
                {project.location}
              </span>
              <span className={`relative w-12 shrink-0 text-right label-xs ${tone.meta}`}>
                {project.year}
              </span>

              <span
                aria-hidden
                className={`relative shrink-0 transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5 ${tone.meta}`}
              >
                <Icon name="arrow" className="h-4 w-4" />
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {/* The preview rides the pointer, centred on it and clear of the row.
          It is portalled to the body so that a transform anywhere up the
          tree cannot turn its `fixed` position into a local one. */}
      {createPortal(
        <AnimatePresence>
        {active && !reduced && (
          <motion.div
            key="preview"
            aria-hidden
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{ x: previewX, y: previewY }}
            className="pointer-events-none fixed left-0 top-0 z-40 hidden lg:block"
          >
            <div className="-translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl shadow-lift">
              <AnimatePresence mode="popLayout">
                <motion.img
                  key={active.id}
                  src={active.heroImageUrl}
                  alt=""
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="h-[16rem] w-[22rem] object-cover"
                />
              </AnimatePresence>
            </div>
          </motion.div>
        )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
