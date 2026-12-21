import { Eyebrow } from './ui'

/** Shared top-of-page banner for the inner pages. */
export function PageHeader({ eyebrow, title, lead, children }) {
  return (
    <header className="shell-grid pb-16 pt-36 sm:pt-44">
      <div className="max-w-3xl">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="mt-6 text-4xl leading-[1.08] font-light sm:text-5xl lg:text-6xl">{title}</h1>
        {lead && (
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-500 sm:text-lg">{lead}</p>
        )}
        {children}
      </div>
    </header>
  )
}
