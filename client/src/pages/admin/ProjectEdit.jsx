import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../../lib/api'
import { Button, ErrorState, Spinner } from '../../components/ui'
import { AdminPageHeader, BackLink } from './AdminLayout'
import { AdminCard, AdminField, AdminSelect, ConfirmButton, Toast, Toggle } from './AdminKit'
import { Icon } from '../../components/Icon'

const categories = ['Residential', 'Commercial', 'Interior', 'Civic', 'Adaptive Reuse', 'Urban']

const blank = {
  title: '',
  slug: '',
  category: 'Residential',
  location: '',
  year: new Date().getFullYear(),
  client: '',
  area: '',
  summary: '',
  description: '',
  heroImageUrl: '',
  featured: false,
  published: true,
  sortOrder: 0,
  images: [],
}

export default function ProjectEdit() {
  const { id } = useParams()
  const isNew = id === 'new'
  const navigate = useNavigate()

  const [form, setForm] = useState(blank)
  const [loading, setLoading] = useState(!isNew)
  const [loadError, setLoadError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (isNew) return
    let active = true
    setLoading(true)
    api.admin
      .project(id)
      .then((p) => active && setForm({ ...blank, ...p, images: p.images ?? [] }))
      .catch((err) => active && setLoadError(err))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [id, isNew])

  const set = (field) => (e) => {
    const value = e?.target?.type === 'number' ? Number(e.target.value) : e.target.value
    setForm((f) => ({ ...f, [field]: value }))
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }))
  }

  const setFlag = (field) => (value) => setForm((f) => ({ ...f, [field]: value }))

  /* ---------------------------------------------------------- gallery */

  const addImage = () =>
    setForm((f) => ({
      ...f,
      images: [...f.images, { url: '', caption: '', sortOrder: f.images.length + 1 }],
    }))

  const updateImage = (index, field, value) =>
    setForm((f) => ({
      ...f,
      images: f.images.map((img, i) => (i === index ? { ...img, [field]: value } : img)),
    }))

  const removeImage = (index) =>
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== index) }))

  const moveImage = (index, delta) =>
    setForm((f) => {
      const next = [...f.images]
      const target = index + delta
      if (target < 0 || target >= next.length) return f
      ;[next[index], next[target]] = [next[target], next[index]]
      return { ...f, images: next.map((img, i) => ({ ...img, sortOrder: i + 1 })) }
    })

  /* ------------------------------------------------------------- save */

  async function onSubmit(e) {
    e.preventDefault()

    const found = {}
    if (!form.title.trim()) found.title = 'A title is required.'
    if (form.year && (form.year < 1800 || form.year > 2100)) found.year = 'Enter a plausible year.'
    setErrors(found)
    if (Object.keys(found).length) return

    const payload = {
      ...form,
      images: form.images
        .filter((i) => i.url.trim())
        .map((i, idx) => ({ url: i.url.trim(), caption: i.caption ?? '', sortOrder: idx + 1 })),
    }

    setSaving(true)
    try {
      if (isNew) {
        const created = await api.admin.createProject(payload)
        setToast({ message: 'Project created', tone: 'good' })
        navigate(`/admin/projects/${created.id}`, { replace: true })
      } else {
        await api.admin.updateProject(id, payload)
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
      await api.admin.deleteProject(id)
      navigate('/admin/projects', { replace: true })
    } catch (err) {
      setToast({ message: err.message, tone: 'bad' })
    }
  }

  if (loading) return <Spinner label="Loading project" />
  if (loadError) return <ErrorState error={loadError} />

  return (
    <form onSubmit={onSubmit}>
      <BackLink to="/admin/projects">All projects</BackLink>

      <AdminPageHeader
        title={isNew ? 'New project' : form.title || 'Edit project'}
        lead={isNew ? 'It will appear on the public site as soon as it is published.' : `/projects/${form.slug}`}
        action={
          <div className="flex items-center gap-2">
            {!isNew && <ConfirmButton onConfirm={onDelete} label="Delete project" />}
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Saving…' : isNew ? 'Create project' : 'Save changes'}
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <AdminCard title="Basics">
            <div className="flex flex-col gap-5">
              <AdminField
                label="Title"
                value={form.title}
                onChange={set('title')}
                error={errors.title}
                placeholder="Clay Court House"
              />
              <AdminField
                label="Slug"
                hint={isNew ? 'leave blank to generate from the title' : ''}
                value={form.slug}
                onChange={set('slug')}
                placeholder="clay-court-house"
              />
              <AdminField
                as="textarea"
                rows={3}
                label="Summary"
                hint="one or two sentences, shown on cards"
                value={form.summary}
                onChange={set('summary')}
              />
              <AdminField
                as="textarea"
                rows={14}
                label="Description"
                hint="Markdown: ## headings, blank lines between paragraphs"
                value={form.description}
                onChange={set('description')}
                className="font-mono"
              />
            </div>
          </AdminCard>

          <AdminCard
            title={`Gallery (${form.images.length})`}
            action={
              <button
                type="button"
                onClick={addImage}
                className="inline-flex items-center gap-1.5 rounded-full bg-clay-500/10 px-3.5 py-1.5 text-xs font-medium text-clay-600 transition-colors hover:bg-clay-500/20"
              >
                Add image
              </button>
            }
          >
            {form.images.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-500">
                No gallery images. The hero image is used on its own.
              </p>
            ) : (
              <ul className="flex flex-col gap-4">
                {form.images.map((img, i) => (
                  <li key={i} className="flex gap-4 rounded-2xl border hairline bg-shell-100/50 p-4">
                    <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-shell-300">
                      {img.url && (
                        <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-3">
                      <AdminField
                        label={`Image ${i + 1} URL`}
                        value={img.url}
                        onChange={(e) => updateImage(i, 'url', e.target.value)}
                        placeholder="https://…"
                      />
                      <AdminField
                        label="Caption"
                        value={img.caption ?? ''}
                        onChange={(e) => updateImage(i, 'caption', e.target.value)}
                      />
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <IconBtn label="Move up" disabled={i === 0} onClick={() => moveImage(i, -1)} rotate="-rotate-90" />
                      <IconBtn label="Move down" disabled={i === form.images.length - 1} onClick={() => moveImage(i, 1)} rotate="rotate-90" />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        aria-label="Remove image"
                        className="rounded-lg p-1.5 text-ink-500 transition-colors hover:bg-clay-500/10 hover:text-clay-600"
                      >
                        <Icon name="close" className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </AdminCard>
        </div>

        {/* ------------------------------------------------------ sidebar */}
        <div className="flex flex-col gap-6">
          <AdminCard title="Visibility">
            <div className="flex flex-col gap-5">
              <Toggle
                label="Published"
                description="Visible on the public site"
                checked={form.published}
                onChange={setFlag('published')}
              />
              <Toggle
                label="Featured"
                description="Shown on the homepage"
                checked={form.featured}
                onChange={setFlag('featured')}
              />
              <AdminField
                label="Sort order"
                type="number"
                hint="lower appears first"
                value={form.sortOrder}
                onChange={set('sortOrder')}
              />
            </div>
          </AdminCard>

          <AdminCard title="Hero image">
            <div className="flex flex-col gap-4">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-shell-300">
                {form.heroImageUrl && (
                  <img src={form.heroImageUrl} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <AdminField
                label="Image URL"
                value={form.heroImageUrl}
                onChange={set('heroImageUrl')}
                placeholder="https://…"
              />
            </div>
          </AdminCard>

          <AdminCard title="Details">
            <div className="flex flex-col gap-5">
              <AdminSelect label="Category" value={form.category} onChange={set('category')} options={categories} />
              <AdminField label="Location" value={form.location} onChange={set('location')} placeholder="Sonoma, California" />
              <AdminField label="Year" type="number" value={form.year} onChange={set('year')} error={errors.year} />
              <AdminField label="Client" value={form.client} onChange={set('client')} placeholder="Private" />
              <AdminField label="Scale" value={form.area} onChange={set('area')} placeholder="3,850 sq ft" />
            </div>
          </AdminCard>
        </div>
      </div>

      <Toast {...(toast ?? {})} onDismiss={() => setToast(null)} />
    </form>
  )
}

function IconBtn({ label, onClick, disabled, rotate }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="rounded-lg p-1.5 text-ink-500 transition-colors hover:bg-ink-900/5 hover:text-ink-900 disabled:opacity-30"
    >
      <Icon name="arrow" className={`h-4 w-4 ${rotate}`} />
    </button>
  )
}
