import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../../lib/api'
import { readingTime } from '../../lib/format'
import { Button, ErrorState, Spinner } from '../../components/ui'
import { AdminPageHeader, BackLink } from './AdminLayout'
import { AdminCard, AdminField, ConfirmButton, Toast, Toggle } from './AdminKit'
import { Prose } from '../../components/Prose'

const blank = {
  title: '', slug: '', excerpt: '', body: '', coverImageUrl: '', author: '', tag: '',
  published: true, publishedAt: new Date().toISOString().slice(0, 10),
}

export default function JournalEdit() {
  const { id } = useParams()
  const isNew = id === 'new'
  const navigate = useNavigate()

  const [form, setForm] = useState(blank)
  const [loading, setLoading] = useState(!isNew)
  const [loadError, setLoadError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [preview, setPreview] = useState(false)

  useEffect(() => {
    if (isNew) return
    let active = true
    api.admin
      .post(id)
      .then(
        (p) =>
          active &&
          setForm({ ...blank, ...p, publishedAt: (p.publishedAt ?? '').slice(0, 10) }),
      )
      .catch((err) => active && setLoadError(err))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [id, isNew])

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) {
      setToast({ message: 'A title is required.', tone: 'bad' })
      return
    }

    const payload = {
      ...form,
      publishedAt: form.publishedAt ? new Date(`${form.publishedAt}T12:00:00Z`).toISOString() : null,
    }

    setSaving(true)
    try {
      if (isNew) {
        const created = await api.admin.createPost(payload)
        navigate(`/admin/journal/${created.id}`, { replace: true })
        setToast({ message: 'Post created', tone: 'good' })
      } else {
        await api.admin.updatePost(id, payload)
        setToast({ message: 'Changes saved', tone: 'good' })
      }
    } catch (err) {
      setToast({ message: err.message, tone: 'bad' })
    } finally {
      setSaving(false)
    }
  }

  async function onDelete() {
    try {
      await api.admin.deletePost(id)
      navigate('/admin/journal', { replace: true })
    } catch (err) {
      setToast({ message: err.message, tone: 'bad' })
    }
  }

  if (loading) return <Spinner label="Loading post" />
  if (loadError) return <ErrorState error={loadError} />

  return (
    <form onSubmit={onSubmit}>
      <BackLink to="/admin/journal">All posts</BackLink>

      <AdminPageHeader
        title={isNew ? 'New post' : form.title || 'Edit post'}
        lead={`${readingTime(form.body)} min read${isNew ? '' : ` · /journal/${form.slug}`}`}
        action={
          <div className="flex items-center gap-2">
            {!isNew && <ConfirmButton onConfirm={onDelete} label="Delete post" />}
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Saving…' : isNew ? 'Create post' : 'Save changes'}
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <AdminCard title="Content">
            <div className="flex flex-col gap-5">
              <AdminField label="Title" value={form.title} onChange={set('title')} required />
              <AdminField
                label="Slug"
                hint={isNew ? 'leave blank to generate' : ''}
                value={form.slug}
                onChange={set('slug')}
              />
              <AdminField
                as="textarea"
                rows={3}
                label="Excerpt"
                hint="shown on the journal index"
                value={form.excerpt}
                onChange={set('excerpt')}
              />
            </div>
          </AdminCard>

          <AdminCard
            title="Body"
            action={
              <button
                type="button"
                onClick={() => setPreview((v) => !v)}
                className="rounded-full bg-ink-900/5 px-3.5 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:bg-ink-900/10"
              >
                {preview ? 'Edit markdown' : 'Preview'}
              </button>
            }
          >
            {preview ? (
              form.body.trim() ? (
                <Prose text={form.body} />
              ) : (
                <p className="py-8 text-center text-sm text-ink-500">Nothing to preview yet.</p>
              )
            ) : (
              <AdminField
                as="textarea"
                rows={22}
                label="Markdown"
                hint="## headings, - lists, > quotes, **bold**"
                value={form.body}
                onChange={set('body')}
                className="font-mono"
              />
            )}
          </AdminCard>
        </div>

        <div className="flex flex-col gap-6">
          <AdminCard title="Publishing">
            <div className="flex flex-col gap-5">
              <Toggle
                label="Published"
                description="Visible on the public journal"
                checked={form.published}
                onChange={(v) => setForm((f) => ({ ...f, published: v }))}
              />
              <AdminField label="Publish date" type="date" value={form.publishedAt} onChange={set('publishedAt')} />
              <AdminField label="Author" value={form.author} onChange={set('author')} placeholder="Mara Oyelaran" />
              <AdminField label="Tag" value={form.tag} onChange={set('tag')} placeholder="Materials" />
            </div>
          </AdminCard>

          <AdminCard title="Cover image">
            <div className="flex flex-col gap-4">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-shell-300">
                {form.coverImageUrl && (
                  <img src={form.coverImageUrl} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <AdminField label="Image URL" value={form.coverImageUrl} onChange={set('coverImageUrl')} placeholder="https://…" />
            </div>
          </AdminCard>
        </div>
      </div>

      <Toast {...(toast ?? {})} onDismiss={() => setToast(null)} />
    </form>
  )
}
