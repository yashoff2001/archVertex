import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../lib/api'
import { useFetch } from '../../lib/useFetch'
import { formatDate } from '../../lib/format'
import { Button, EmptyState, ErrorState, Spinner } from '../../components/ui'
import { AdminPageHeader } from './AdminLayout'
import { Badge, ConfirmButton, Toast } from './AdminKit'

export default function JournalAdmin() {
  const { data, error, loading, reload } = useFetch(() => api.admin.journal(), [])
  const [toast, setToast] = useState(null)

  async function remove(id, title) {
    try {
      await api.admin.deletePost(id)
      setToast({ message: `Deleted “${title}”`, tone: 'good' })
      reload()
    } catch (err) {
      setToast({ message: err.message, tone: 'bad' })
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Journal"
        lead="Studio writing, newest first on the public site."
        action={<Button to="/admin/journal/new" size="sm">Write a post</Button>}
      />

      {loading && <Spinner label="Loading posts" />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data?.length === 0 && (
        <EmptyState title="No posts yet">Write the first entry for the journal.</EmptyState>
      )}

      {data?.length > 0 && (
        <div className="flex flex-col gap-3">
          {data.map((p) => (
            <article key={p.id} className="flex items-start gap-4 rounded-2xl border hairline bg-shell-50 p-5">
              <div className="hidden h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-shell-300 sm:block">
                {p.coverImageUrl && (
                  <img src={p.coverImageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to={`/admin/journal/${p.id}`}
                    className="text-base font-medium text-ink-900 hover:text-clay-600"
                  >
                    {p.title}
                  </Link>
                  <Badge tone={p.published ? 'good' : 'neutral'}>
                    {p.published ? 'Published' : 'Draft'}
                  </Badge>
                  {p.tag && <Badge tone="warn">{p.tag}</Badge>}
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-500">{p.excerpt}</p>
                <p className="mt-2 text-xs text-ink-500/80">
                  {p.author ? `${p.author} · ` : ''}{formatDate(p.publishedAt)} · /{p.slug}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Link
                  to={`/admin/journal/${p.id}`}
                  className="rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-500 transition-colors hover:bg-ink-900/5 hover:text-ink-900"
                >
                  Edit
                </Link>
                <ConfirmButton onConfirm={() => remove(p.id, p.title)} />
              </div>
            </article>
          ))}
        </div>
      )}

      <Toast {...(toast ?? {})} onDismiss={() => setToast(null)} />
    </>
  )
}
