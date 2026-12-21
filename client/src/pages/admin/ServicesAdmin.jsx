import { useState } from 'react'
import { api } from '../../lib/api'
import { useFetch } from '../../lib/useFetch'
import { Button, EmptyState, ErrorState, Spinner } from '../../components/ui'
import { AdminPageHeader } from './AdminLayout'
import { AdminCard, AdminField, AdminSelect, Badge, ConfirmButton, Toast, Toggle } from './AdminKit'
import { Icon } from '../../components/Icon'

const icons = ['drafting', 'room', 'layers', 'grid', 'leaf', 'clipboard']

const blank = { title: '', summary: '', description: '', icon: 'drafting', sortOrder: 0, published: true }

export default function ServicesAdmin() {
  const { data, error, loading, reload } = useFetch(() => api.admin.services(), [])
  const [editing, setEditing] = useState(null) // service object or 'new'
  const [toast, setToast] = useState(null)

  async function remove(id, title) {
    try {
      await api.admin.deleteService(id)
      setToast({ message: `Deleted “${title}”`, tone: 'good' })
      if (editing?.id === id) setEditing(null)
      reload()
    } catch (err) {
      setToast({ message: err.message, tone: 'bad' })
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Services"
        lead="Shown on the homepage grid and the services page, in sort order."
        action={
          <Button size="sm" onClick={() => setEditing({ ...blank, sortOrder: (data?.length ?? 0) + 1 })}>
            Add service
          </Button>
        }
      />

      {loading && <Spinner label="Loading services" />}
      {error && <ErrorState error={error} onRetry={reload} />}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className={`flex flex-col gap-3 ${editing ? 'lg:col-span-3' : 'lg:col-span-5'}`}>
          {data?.length === 0 && <EmptyState title="No services yet">Add the first one.</EmptyState>}

          {data?.map((s) => (
            <article
              key={s.id}
              className={`flex items-start gap-4 rounded-2xl border bg-shell-50 p-5 transition-colors ${
                editing?.id === s.id ? 'border-clay-500/50' : 'hairline'
              }`}
            >
              <span className="shrink-0 rounded-xl bg-clay-500/10 p-2.5 text-clay-600">
                <Icon name={s.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-base font-medium text-ink-900">{s.title}</h3>
                  <Badge tone={s.published ? 'good' : 'neutral'}>
                    {s.published ? 'Published' : 'Hidden'}
                  </Badge>
                  <span className="text-xs text-ink-500">#{s.sortOrder}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{s.summary}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditing(s)}
                  className="rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-500 transition-colors hover:bg-ink-900/5 hover:text-ink-900"
                >
                  Edit
                </button>
                <ConfirmButton onConfirm={() => remove(s.id, s.title)} />
              </div>
            </article>
          ))}
        </div>

        {editing && (
          <div className="lg:col-span-2">
            <ServiceForm
              key={editing.id ?? 'new'}
              initial={editing}
              onCancel={() => setEditing(null)}
              onSaved={(msg) => {
                setToast({ message: msg, tone: 'good' })
                setEditing(null)
                reload()
              }}
              onError={(msg) => setToast({ message: msg, tone: 'bad' })}
            />
          </div>
        )}
      </div>

      <Toast {...(toast ?? {})} onDismiss={() => setToast(null)} />
    </>
  )
}

function ServiceForm({ initial, onCancel, onSaved, onError }) {
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)
  const isNew = !initial.id

  const set = (field) => (e) =>
    setForm((f) => ({
      ...f,
      [field]: e.target.type === 'number' ? Number(e.target.value) : e.target.value,
    }))

  async function submit(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    setSaving(true)
    try {
      if (isNew) await api.admin.createService(form)
      else await api.admin.updateService(form.id, form)
      onSaved(isNew ? 'Service created' : 'Service updated')
    } catch (err) {
      onError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="lg:sticky lg:top-32">
      <AdminCard title={isNew ? 'New service' : 'Edit service'}>
        <div className="flex flex-col gap-5">
          <AdminField label="Title" value={form.title} onChange={set('title')} required />
          <AdminField as="textarea" rows={3} label="Summary" value={form.summary ?? ''} onChange={set('summary')} />
          <AdminField as="textarea" rows={8} label="Description" hint="markdown" value={form.description ?? ''} onChange={set('description')} />
          <AdminSelect label="Icon" value={form.icon} onChange={set('icon')} options={icons} />
          <div className="flex items-end gap-4">
            <AdminField label="Sort order" type="number" value={form.sortOrder} onChange={set('sortOrder')} className="w-32" />
            <div className="pb-2">
              <Toggle
                label="Published"
                checked={form.published}
                onChange={(v) => setForm((f) => ({ ...f, published: v }))}
              />
            </div>
          </div>

          <div className="flex gap-2 border-t hairline pt-5">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Saving…' : isNew ? 'Create' : 'Save'}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
          </div>
        </div>
      </AdminCard>
    </form>
  )
}
