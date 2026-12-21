import { Link } from 'react-router-dom'
import { api } from '../../lib/api'
import { useFetch } from '../../lib/useFetch'
import { formatDateTime } from '../../lib/format'
import { useAuth } from '../../lib/auth'
import { ErrorState, Spinner } from '../../components/ui'
import { AdminPageHeader } from './AdminLayout'
import { AdminCard, Badge } from './AdminKit'
import { Icon } from '../../components/Icon'

export default function Dashboard() {
  const { session } = useAuth()
  const stats = useFetch(() => api.admin.stats(), [])
  const recent = useFetch(() => api.admin.inquiries(), [])

  const tiles = stats.data
    ? [
        { label: 'Projects', value: stats.data.projects, sub: `${stats.data.publishedProjects} published`, to: '/admin/projects' },
        { label: 'Services', value: stats.data.services, sub: 'Offered', to: '/admin/services' },
        { label: 'Team', value: stats.data.team, sub: 'Members', to: '/admin/team' },
        { label: 'Journal', value: stats.data.posts, sub: 'Posts', to: '/admin/journal' },
        {
          label: 'Inquiries',
          value: stats.data.inquiries,
          sub: stats.data.newInquiries > 0 ? `${stats.data.newInquiries} unhandled` : 'All handled',
          to: '/admin/inquiries',
          alert: stats.data.newInquiries > 0,
        },
      ]
    : []

  return (
    <>
      <AdminPageHeader
        title={`Good day${session?.displayName ? `, ${session.displayName}` : ''}`}
        lead="Everything the public site reads comes from here."
      />

      {stats.loading && <Spinner label="Loading overview" />}
      {stats.error && <ErrorState error={stats.error} onRetry={stats.reload} />}

      {stats.data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {tiles.map((t) => (
            <Link
              key={t.label}
              to={t.to}
              className="group rounded-3xl border hairline bg-shell-50 p-6 transition-all duration-300 hover:border-clay-500/40 hover:shadow-sm"
            >
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-ink-500">{t.label}</p>
              <p className="mt-3 font-display text-4xl font-light text-ink-900">{t.value}</p>
              <p className={`mt-1.5 text-xs ${t.alert ? 'font-medium text-clay-600' : 'text-ink-500'}`}>
                {t.sub}
              </p>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <AdminCard
          className="lg:col-span-2"
          title="Latest inquiries"
          action={
            <Link to="/admin/inquiries" className="text-xs text-clay-600 hover:underline">
              View all
            </Link>
          }
        >
          {recent.loading && <p className="py-6 text-center text-sm text-ink-500">Loading…</p>}
          {recent.error && <ErrorState error={recent.error} onRetry={recent.reload} />}
          {recent.data?.length === 0 && (
            <p className="py-8 text-center text-sm text-ink-500">No inquiries yet.</p>
          )}
          {recent.data?.length > 0 && (
            <ul className="flex flex-col divide-y divide-ink-900/8">
              {recent.data.slice(0, 5).map((i) => (
                <li key={i.id} className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-900">
                      {i.name} <span className="font-normal text-ink-500">· {i.email}</span>
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-500">{i.message}</p>
                    <p className="mt-1.5 text-[0.7rem] text-ink-500/70">{formatDateTime(i.createdAt)}</p>
                  </div>
                  <Badge tone={i.handled ? 'good' : 'warn'}>{i.handled ? 'Handled' : 'New'}</Badge>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>

        <AdminCard title="Quick actions">
          <div className="flex flex-col gap-2">
            {[
              { to: '/admin/projects/new', label: 'Add a project', icon: 'drafting' },
              { to: '/admin/journal/new', label: 'Write a journal post', icon: 'clipboard' },
              { to: '/admin/team', label: 'Update the team', icon: 'room' },
              { to: '/admin/services', label: 'Edit services', icon: 'grid' },
            ].map((a) => (
              <Link
                key={a.to}
                to={a.to}
                className="group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-ink-700 transition-colors hover:bg-clay-500/8 hover:text-clay-600"
              >
                <span className="rounded-xl bg-ink-900/5 p-2 text-ink-500 transition-colors group-hover:bg-clay-500/15 group-hover:text-clay-600">
                  <Icon name={a.icon} className="h-4 w-4" />
                </span>
                {a.label}
                <Icon name="arrow" className="ml-auto h-4 w-4 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </Link>
            ))}
          </div>
        </AdminCard>
      </div>
    </>
  )
}
