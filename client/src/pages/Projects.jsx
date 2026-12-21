import { useMemo, useState } from 'react'
import { api } from '../lib/api'
import { useFetch } from '../lib/useFetch'
import { PageHeader } from '../components/PageHeader'
import { ProjectCard } from '../components/ProjectCard'
import { EmptyState, ErrorState, Reveal, Spinner } from '../components/ui'

export default function Projects() {
  const [active, setActive] = useState('All')
  const { data, error, loading, reload } = useFetch(() => api.projects(), [])

  const categories = useMemo(() => {
    if (!data) return ['All']
    return ['All', ...Array.from(new Set(data.map((p) => p.category).filter(Boolean))).sort()]
  }, [data])

  const visible = useMemo(
    () => (data ?? []).filter((p) => active === 'All' || p.category === active),
    [data, active],
  )

  return (
    <>
      <PageHeader
        eyebrow="Work"
        title="Projects"
        lead="Built work and work in progress, newest first. Each entry includes the brief, the constraints and what we would change."
      />

      <section className="shell-grid pb-24">
        {loading && <Spinner label="Loading projects" />}
        {error && <ErrorState error={error} onRetry={reload} />}

        {data && (
          <>
            <div
              role="group"
              aria-label="Filter projects by category"
              className="flex flex-wrap gap-2.5 border-y hairline py-5"
            >
              {categories.map((c) => {
                const isActive = c === active
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setActive(c)}
                    aria-pressed={isActive}
                    className={`rounded-full px-5 py-2 text-sm transition-all duration-300 ease-soft ${
                      isActive
                        ? 'bg-ink-900 text-shell-50'
                        : 'border hairline text-ink-500 hover:border-clay-500 hover:text-clay-600'
                    }`}
                  >
                    {c}
                  </button>
                )
              })}
              <span className="ml-auto self-center text-sm text-ink-500">
                {visible.length} {visible.length === 1 ? 'project' : 'projects'}
              </span>
            </div>

            {visible.length === 0 ? (
              <EmptyState title="Nothing here yet" className="mt-16">
                We have not published anything in this category. Try another filter.
              </EmptyState>
            ) : (
              <div className="mt-16 grid gap-x-8 gap-y-16 sm:grid-cols-2">
                {visible.map((p, i) => (
                  <Reveal
                    key={p.id}
                    delay={(i % 2) * 90}
                    className={i % 3 === 0 ? 'sm:col-span-2' : ''}
                  >
                    <ProjectCard
                      project={p}
                      priority={i < 2}
                      ratio={i % 3 === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]'}
                    />
                  </Reveal>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </>
  )
}
