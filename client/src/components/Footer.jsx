import { Link } from 'react-router-dom'
import { nav, site } from '../config'
import { Icon } from './Icon'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-32 bg-ink-900 text-shell-200">
      <div className="shell-grid py-20">
        <div className="grid gap-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-light text-shell-50">{site.name}</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-shell-200/70">
              {site.descriptor} Working from San Francisco since {site.founded}.
            </p>
            <Link
              to="/contact"
              className="group mt-8 inline-flex items-center gap-2 text-sm text-clay-400 transition-colors hover:text-clay-400/80"
            >
              Start a conversation
              <Icon name="arrow" className="h-4 w-4 transition-transform duration-300 ease-soft group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-shell-200/50">Explore</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {[...nav, { label: 'Contact', to: '/contact' }].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-shell-200/80 transition-colors hover:text-shell-50">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-shell-200/50">Studio</h3>
            <address className="mt-5 space-y-3 text-sm not-italic text-shell-200/80">
              <p>{site.address.line1}<br />{site.address.line2}</p>
              <p>
                <a href={`mailto:${site.email}`} className="transition-colors hover:text-shell-50">{site.email}</a>
              </p>
              <p>
                <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`} className="transition-colors hover:text-shell-50">
                  {site.phone}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-shell-200/15 pt-8 text-xs text-shell-200/50 sm:flex-row sm:items-center sm:justify-between">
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
