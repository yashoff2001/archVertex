import { useMemo, useState } from 'react'
import { api } from '../../lib/api'
import { useFetch } from '../../lib/useFetch'
import { formatDateTime } from '../../lib/format'
import { EmptyState, ErrorState, Spinner } from '../../components/ui'
import { AdminPageHeader } from './AdminLayout'
import { Badge, ConfirmButton, Toast } from './AdminKit'
import { Icon } from '../../components/Icon'

const filters = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'Unhandled' },
  { key: 'done', label: 'Handled' },
]

export default function InquiriesAdmin() {
  const { data, error, loading, reload } = useFetch(() => api.admin.inquiries(), [])
  const [filter, setFilter] = useState('all')
  const [toast, setToast] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const visible = useMemo(() => {
    if (!data) return []
    if (filter === 'new') return data.filter((i) => !i.handled)
    if (filter === 'done') return data.filter((i) => i.handled)
    return data
  }, [data, filter])

  async function toggle(inquiry) {
    setBusyId(inquiry.id)
    try {
      await api.admin.setInquiryHandled(inquiry.id, !inquiry.handled)
      reload()
    } catch (err) {
      setToast({ message: err.message, tone: 'bad' })
    } finally {
      setBusyId(null)
    }
  }

  async function remove(id) {
    try {
      await api.admin.deleteInquiry(id)
      setToast({ message: 'Inquiry deleted', tone: 'good' })
      reload()
    } catch (err) {
      setToast({ message: err.message, tone: 'bad' })
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Inquiries"
        lead="Messages from the public contact form."
        action={
          <div className="flex gap-1.5">
            {filters.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                aria-pressed={filter === f.key}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  filter === f.key
                    ? 'bg-ink-900 text-shell-50'
                    : 'border hairline text-ink-500 hover:text-ink-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      />

      {loading && <Spinner label="Loading inquiries" />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data && visible.length === 0 && (
        <EmptyState title="Nothing here">
          {filter === 'all'
            ? 'No one has used the contact form yet.'
            : 'No inquiries match this filter.'}
        </EmptyState>
      )}

      {visible.length > 0 && (
        <div className="flex flex-col gap-3">
          {visible.map((i) => (
            <article
              key={i.id}
              className={`rounded-3xl border bg-shell-50 p-6 transition-colors ${
                i.handled ? 'hairline' : 'border-clay-500/30'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-base font-medium text-ink-900">{i.name}</h2>
                    <Badge tone={i.handled ? 'good' : 'warn'}>{i.handled ? 'Handled' : 'New'}</Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-500">
                    <a href={`mailto:${i.email}`} className="inline-flex items-center gap-1.5 hover:text-clay-600">
                      <Icon name="mail" className="h-3.5 w-3.5" />
                      {i.email}
                    </a>
                    {i.phone && (
                      <a href={`tel:${i.phone.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-clay-600">
                        <Icon name="phone" className="h-3.5 w-3.5" />
                        {i.phone}
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={busyId === i.id}
                    onClick={() => toggle(i)}
                    className="rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-500 transition-colors hover:bg-olive-500/10 hover:text-olive-600 disabled:opacity-50"
                  >
                    {i.handled ? 'Mark unhandled' : 'Mark handled'}
                  </button>
                  <ConfirmButton onConfirm={() => remove(i.id)} />
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line rounded-2xl bg-shell-100/70 p-4 text-sm leading-relaxed text-ink-700">
                {i.message}
              </p>

              <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-xs text-ink-500">
                {i.projectType && (
                  <div className="flex gap-1.5">
                    <dt className="uppercase tracking-[0.1em]">Type</dt>
                    <dd className="text-ink-900">{i.projectType}</dd>
                  </div>
                )}
                {i.budget && (
                  <div className="flex gap-1.5">
                    <dt className="uppercase tracking-[0.1em]">Budget</dt>
                    <dd className="text-ink-900">{i.budget}</dd>
                  </div>
                )}
                <div className="flex gap-1.5">
                  <dt className="uppercase tracking-[0.1em]">Received</dt>
                  <dd className="text-ink-900">{formatDateTime(i.createdAt)}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}

      <Toast {...(toast ?? {})} onDismiss={() => setToast(null)} />
    </>
  )
}
