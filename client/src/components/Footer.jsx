import { Link } from 'react-router-dom'
import { nav, site } from '../config'
import { Icon } from './Icon'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative mt-32 overflow-hidden bg-ink-900 text-shell-200">
      {/* Warm bloom in the corner, so the black is not perfectly flat. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-clay-500/12 blur-[120px]"
      />

      <div className="shell-grid relative py-20 lg:py-24">
        {/* ------------------------------------------------- Closing line */}
        <div className="flex flex-col gap-8 border-b border-shell-200/12 pb-14 lg:flex-row lg:items-end lg:justify-between">
          <p className="display max-w-2xl text-[2.25rem] text-shell-50 sm:text-[3rem] lg:text-[3.5rem]">
            Let’s build something
            <span className="block text-clay-400 italic">worth keeping.</span>
          </p>
          <Link
            to="/contact"
            className="group inline-flex shrink-0 items-center gap-4 text-shell-50"
          >
            <span className="label-xs text-shell-200/60">Start a project</span>
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-shell-200/25 transition-all duration-500 ease-out-expo group-hover:border-clay-400 group-hover:bg-clay-400 group-hover:text-ink-900">
              <Icon name="arrow" className="h-5 w-5" strokeWidth={1.5} />
            </span>
          </Link>
        </div>

        {/* ------------------------------------------------------ Columns */}
        <div className="mt-14 grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-clay-400" />
              <p className="display text-[1.5rem] text-shell-50">{site.name}</p>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-shell-200/60">
              {site.descriptor} Working from San Francisco since {site.founded}.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="label-xs text-shell-200/45">Explore</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {[...nav, { label: 'Contact', to: '/contact' }].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="link-rule text-shell-200/80 transition-colors hover:text-shell-50">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="label-xs text-shell-200/45">Studio</h3>
            <address className="mt-5 space-y-3 text-sm not-italic text-shell-200/80">
              <p className="text-shell-200/60">{site.address.line1}<br />{site.address.line2}</p>
              <p>
                <a href={`mailto:${site.email}`} className="link-rule transition-colors hover:text-shell-50">{site.email}</a>
              </p>
              <p>
                <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`} className="link-rule transition-colors hover:text-shell-50">
                  {site.phone}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-shell-200/12 pt-8 text-xs text-shell-200/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {site.name}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            {site.social.map((s) =>
              s.href.startsWith('/') ? (
                <Link key={s.label} to={s.href} className="transition-colors hover:text-shell-50">{s.label}</Link>
              ) : (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="transition-colors hover:text-shell-50"
                >
                  {s.label}
                </a>
              ),
            )}
            <Link to="/admin" className="transition-colors hover:text-shell-50">Studio login</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
