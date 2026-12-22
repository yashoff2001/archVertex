import { useLayoutEffect, useRef } from 'react'
import { Blueprint, Eyebrow } from './ui'
import { SplitHeading } from './motion'
import { drift, rise } from '../lib/motion'

/** Shared top-of-page banner for the inner pages. */
export function PageHeader({ eyebrow, title, lead, children }) {
  const contentRef = useRef(null)
  const motifRef = useRef(null)

  // The banner is above the fold, so it plays on mount rather than on scroll.
  useLayoutEffect(() => {
    const items = contentRef.current?.querySelectorAll('[data-rise]')
    return rise(Array.from(items ?? []), { delay: 40, gap: 90 })
  }, [title])

  // Keeps the drawing-board motif from sitting perfectly still.
  useLayoutEffect(() => drift(motifRef.current, { distance: 12, duration: 18000 }), [])

  return (
    <header className="relative overflow-hidden shell-grid pb-16 pt-36 sm:pt-44">
      {/* Soft wash behind the title so the page opens with a little depth. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-20 h-[34rem] bg-[radial-gradient(60%_55%_at_18%_0%,var(--color-shell-50)_0%,transparent_70%)]"
      />

      {/* Drawing-board motif on the right, drifting slowly so the banner is
          never completely static. Fades out before it reaches the text. */}
      <div ref={motifRef} aria-hidden className="pointer-events-none absolute inset-0">
        <Blueprint className="-right-20 -top-24 h-[34rem] w-[34rem] opacity-50 [mask-image:radial-gradient(48%_42%_at_66%_30%,#000,transparent)]" />
      </div>

      <div ref={contentRef} className="relative max-w-4xl">
        {eyebrow && (
          <div data-rise>
            <Eyebrow>{eyebrow}</Eyebrow>
          </div>
        )}

        <SplitHeading
          as="h1"
          delay={120}
          gap={100}
          className="display mt-6 text-[2.75rem] sm:text-[4rem] lg:text-[4.75rem]"
        >
          {title}
        </SplitHeading>

        {lead && (
          <p data-rise className="mt-7 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-500 sm:text-lg">
            {lead}
          </p>
        )}

        {children}
      </div>
    </header>
  )
}
