import { useState } from 'react'
import { api } from '../../lib/api'
import { useFetch } from '../../lib/useFetch'
import { Button, EmptyState, ErrorState, Spinner } from '../../components/ui'
import { AdminPageHeader } from './AdminLayout'
import { AdminCard, AdminField, Badge, ConfirmButton, Toast, Toggle } from './AdminKit'

const blank = {
  name: '', role: '', bio: '', photoUrl: '', email: '', linkedIn: '', sortOrder: 0, published: true,
}

export default function TeamAdmin() {
  const { data, error, loading, reload } = useFetch(() => api.admin.team(), [])
  const [editing, setEditing] = useState(null)
  const [toast, setToast] = useState(null)

  async function remove(id, name) {
    try {
      await api.admin.deleteMember(id)
      setToast({ message: `Removed ${name}`, tone: 'good' })
      if (editing?.id === id) setEditing(null)
      reload()
    } catch (err) {
      setToast({ message: err.message, tone: 'bad' })
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Team"
        lead="Partners and associates shown on the studio page."
        action={
          <Button size="sm" onClick={() => setEditing({ ...blank, sortOrder: (data?.length ?? 0) + 1 })}>
            Add member
          </Button>
        }
      />

      {loading && <Spinner label="Loading the team" />}
      {error && <ErrorState error={error} onRetry={reload} />}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className={`flex flex-col gap-3 ${editing ? 'lg:col-span-3' : 'lg:col-span-5'}`}>
          {data?.length === 0 && <EmptyState title="Nobody listed yet">Add the first team member.</EmptyState>}

          {data?.map((m) => (
            <article
              key={m.id}
              className={`flex items-start gap-4 rounded-2xl border bg-shell-50 p-5 transition-colors ${
                editing?.id === m.id ? 'border-clay-500/50' : 'hairline'
              }`}
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-shell-300">
                {m.photoUrl && <img src={m.photoUrl} alt="" loading="lazy" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-base font-medium text-ink-900">{m.name}</h3>
                  <Badge tone={m.published ? 'good' : 'neutral'}>{m.published ? 'Visible' : 'Hidden'}</Badge>
                </div>
                <p className="mt-0.5 text-xs uppercase tracking-[0.12em] text-clay-600">{m.role}</p>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-500">{m.bio}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditing(m)}
                  className="rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-500 transition-colors hover:bg-ink-900/5 hover:text-ink-900"
                >
                  Edit
                </button>
                <ConfirmButton onConfirm={() => remove(m.id, m.name)} label="Remove" />
              </div>
            </article>
          ))}
        </div>

        {editing && (
          <div className="lg:col-span-2">
            <MemberForm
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

function MemberForm({ initial, onCancel, onSaved, onError }) {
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
    if (!form.name.trim()) return
    setSaving(true)
    try {
      if (isNew) await api.admin.createMember(form)
      else await api.admin.updateMember(form.id, form)
      onSaved(isNew ? 'Member added' : 'Member updated')
    } catch (err) {
      onError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="lg:sticky lg:top-32">
      <AdminCard title={isNew ? 'New team member' : 'Edit member'}>
        <div className="flex flex-col gap-5">
          <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-shell-300">
            {form.photoUrl && <img src={form.photoUrl} alt="" className="h-full w-full object-cover" />}
          </div>
          <AdminField label="Photo URL" value={form.photoUrl ?? ''} onChange={set('photoUrl')} placeholder="https://…" />
          <AdminField label="Name" value={form.name} onChange={set('name')} required />
          <AdminField label="Role" value={form.role ?? ''} onChange={set('role')} placeholder="Founding Partner" />
          <AdminField as="textarea" rows={5} label="Bio" value={form.bio ?? ''} onChange={set('bio')} />
          <AdminField label="Email" type="email" value={form.email ?? ''} onChange={set('email')} />
          <AdminField label="LinkedIn" value={form.linkedIn ?? ''} onChange={set('linkedIn')} placeholder="https://linkedin.com/in/…" />
          <div className="flex items-end gap-4">
            <AdminField label="Sort order" type="number" value={form.sortOrder} onChange={set('sortOrder')} className="w-32" />
            <div className="pb-2">
              <Toggle
                label="Visible"
                checked={form.published}
                onChange={(v) => setForm((f) => ({ ...f, published: v }))}
              />
            </div>
          </div>

          <div className="flex gap-2 border-t hairline pt-5">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Saving…' : isNew ? 'Add member' : 'Save'}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
          </div>
        </div>
      </AdminCard>
    </form>
  )
}
