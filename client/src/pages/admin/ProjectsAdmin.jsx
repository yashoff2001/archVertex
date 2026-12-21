import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../lib/api'
import { useFetch } from '../../lib/useFetch'
import { Button, EmptyState, ErrorState, Spinner } from '../../components/ui'
import { AdminPageHeader } from './AdminLayout'
import { Badge, ConfirmButton, Toast } from './AdminKit'

export default function ProjectsAdmin() {
  const { data, error, loading, reload } = useFetch(() => api.admin.projects(), [])
  const [toast, setToast] = useState(null)
  const [busyId, setBusyId] = useState(null)

  async function remove(id, title) {
    setBusyId(id)
    try {
      await api.admin.deleteProject(id)
      setToast({ message: `Deleted “${title}”`, tone: 'good' })
      reload()
    } catch (err) {
      setToast({ message: err.message, tone: 'bad' })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Projects"
        lead="Published projects appear on the public site in sort order."
        action={<Button to="/admin/projects/new" size="sm">Add project</Button>}
      />

      {loading && <Spinner label="Loading projects" />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data?.length === 0 && (
        <EmptyState title="No projects yet">
          Add your first project and it will appear on the public site immediately.
        </EmptyState>
      )}

      {data?.length > 0 && (
        <div className="overflow-hidden rounded-3xl border hairline bg-shell-50">
          <table className="w-full text-left text-sm">
            <thead className="border-b hairline bg-shell-100/60 text-xs uppercase tracking-[0.1em] text-ink-500">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Project</th>
                <th scope="col" className="hidden px-5 py-3 font-medium md:table-cell">Category</th>
                <th scope="col" className="hidden px-5 py-3 font-medium lg:table-cell">Year</th>
                <th scope="col" className="px-5 py-3 font-medium">Status</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-900/8">
              {data.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-shell-100/50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {p.heroImageUrl && (
                        <img
                          src={p.heroImageUrl}
                          alt=""
                          loading="lazy"
                          className="h-11 w-16 shrink-0 rounded-lg object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <Link
                          to={`/admin/projects/${p.id}`}
                          className="block truncate font-medium text-ink-900 hover:text-clay-600"
                        >
                          {p.title}
                        </Link>
                        <p className="truncate text-xs text-ink-500">/{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-5 py-3.5 text-ink-500 md:table-cell">{p.category || '—'}</td>
                  <td className="hidden px-5 py-3.5 text-ink-500 lg:table-cell">{p.year || '—'}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone={p.published ? 'good' : 'neutral'}>
                        {p.published ? 'Published' : 'Draft'}
                      </Badge>
                      {p.featured && <Badge tone="warn">Featured</Badge>}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/admin/projects/${p.id}`}
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-500 transition-colors hover:bg-ink-900/5 hover:text-ink-900"
                      >
                        Edit
                      </Link>
                      <ConfirmButton
                        pending={busyId === p.id}
                        onConfirm={() => remove(p.id, p.title)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Toast {...(toast ?? {})} onDismiss={() => setToast(null)} />
    </>
  )
}
