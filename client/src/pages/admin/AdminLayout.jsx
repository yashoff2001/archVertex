import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { site } from '../../config'
import { Icon } from '../../components/Icon'

const links = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/projects', label: 'Projects' },
  { to: '/admin/services', label: 'Services' },
  { to: '/admin/team', label: 'Team' },
  { to: '/admin/journal', label: 'Journal' },
  { to: '/admin/inquiries', label: 'Inquiries' },
]

export function AdminLayout() {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  function signOut() {
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-shell-200/50">
      <header className="sticky top-0 z-40 border-b hairline bg-shell-100/90 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[82rem] items-center justify-between gap-6 px-6 py-3.5 lg:px-10">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="font-display text-lg font-light text-ink-900">
              {site.name}
            </Link>
            <span className="rounded-full bg-clay-500/12 px-2.5 py-0.5 text-[0.65rem] font-medium uppercase tracking-[0.12em] text-clay-600">
              Studio CMS
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="hidden text-xs text-ink-500 transition-colors hover:text-clay-600 sm:inline"
            >
              View site ↗
            </Link>
            <span className="hidden text-xs text-ink-500 md:inline">{session?.email}</span>
            <button
              type="button"
              onClick={signOut}
              className="rounded-full border hairline px-4 py-1.5 text-xs text-ink-700 transition-colors hover:border-clay-500 hover:text-clay-600"
            >
              Sign out
            </button>
          </div>
        </div>

        <nav aria-label="Admin sections" className="border-t hairline">
          <div className="mx-auto flex w-full max-w-[82rem] gap-1 overflow-x-auto px-4 lg:px-8">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `shrink-0 border-b-2 px-4 py-3 text-sm transition-colors ${
                    isActive
                      ? 'border-clay-500 text-clay-600'
                      : 'border-transparent text-ink-500 hover:text-ink-900'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[82rem] px-6 py-10 lg:px-10">
        <Outlet />
      </main>
    </div>
  )
}

export function AdminPageHeader({ title, lead, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-light text-ink-900">{title}</h1>
        {lead && <p className="mt-1.5 text-sm text-ink-500">{lead}</p>}
      </div>
      {action}
    </div>
  )
}

export function BackLink({ to, children }) {
  return (
    <Link
      to={to}
      className="group mb-6 inline-flex items-center gap-2 text-sm text-ink-500 transition-colors hover:text-clay-600"
    >
      <Icon name="arrow" className="h-4 w-4 rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
      {children}
    </Link>
  )
}
