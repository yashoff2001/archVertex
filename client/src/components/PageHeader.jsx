import { Blueprint, Eyebrow } from './ui'

/** Shared top-of-page banner for the inner pages. */
export function PageHeader({ eyebrow, title, lead, children }) {
  return (
    <header className="relative overflow-hidden shell-grid pb-16 pt-36 sm:pt-44">
      {/* Soft wash behind the title so the page opens with a little depth. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-20 h-[34rem] bg-[radial-gradient(60%_55%_at_18%_0%,var(--color-shell-50)_0%,transparent_70%)]"
      />

      {/* Drawing-board motif on the right, drifting slowly so the banner is
          never completely static. Fades out before it reaches the text. */}
      <Blueprint className="drift -right-20 -top-24 h-[34rem] w-[34rem] opacity-50 [mask-image:radial-gradient(48%_42%_at_66%_30%,#000,transparent)]" />

      <div className="relative max-w-4xl">
        {eyebrow && (
          <div data-rise style={{ '--rise-delay': '40ms' }}>
            <Eyebrow>{eyebrow}</Eyebrow>
          </div>
        )}

        <h1
          data-rise
          style={{ '--rise-delay': '120ms' }}
          className="display mt-6 text-[2.75rem] sm:text-[4rem] lg:text-[4.75rem]"
        >
          {title}
        </h1>

        {lead && (
          <p
            data-rise
            style={{ '--rise-delay': '220ms' }}
            className="mt-7 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-500 sm:text-lg"
          >
            {lead}
          </p>
        )}

        {children}
      </div>
    </header>
  )
}
