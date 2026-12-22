import { useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { api } from '../lib/api'
import { useFetch } from '../lib/useFetch'
import { PageHeader } from '../components/PageHeader'
import { ProjectCard } from '../components/ProjectCard'
import { ProjectIndex } from '../components/ProjectIndex'
import { EmptyState, ErrorState, Reveal, Spinner } from '../components/ui'

const views = [
  { id: 'index', label: 'Index' },
  { id: 'grid', label: 'Grid' },
]

const ease = [0.16, 1, 0.3, 1]

export default function Projects() {
  const [active, setActive] = useState('All')
  const [view, setView] = useState('index')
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
            {/* The toolbar follows the page down: filters on the left, the
                way of reading them on the right. */}
            <div className="sticky top-[4.5rem] z-30 -mx-6 flex flex-wrap items-center gap-x-2 gap-y-3 border-y hairline frost px-6 py-4 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
              <LayoutGroup id="filters">
                <div role="group" aria-label="Filter projects by category" className="flex flex-wrap items-center gap-2">
                  {categories.map((c) => {
                    const isActive = c === active
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setActive(c)}
                        aria-pressed={isActive}
                        className={`relative rounded-full px-4 py-2 text-[0.8125rem] tracking-[-0.01em] transition-colors duration-300 ${
                          isActive ? 'text-shell-50' : 'border hairline text-ink-500 hover:text-ink-900'
                        }`}
                      >
                        {/* One ink pill travels between filters rather than
                            each pill filling and emptying in place. */}
                        {isActive && (
                          <motion.span
                            layoutId="filter-pill"
                            aria-hidden
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-ink-900 shadow-soft"
                          />
                        )}
                        <span className="relative">{c}</span>
                      </button>
                    )
                  })}
                </div>
              </LayoutGroup>

              <div className="ml-auto flex items-center gap-4">
                <span aria-live="polite" className="label-xs text-ink-500">
                  {visible.length} {visible.length === 1 ? 'project' : 'projects'}
                </span>

                <LayoutGroup id="views">
                  <div role="group" aria-label="Change layout" className="flex items-center rounded-full border hairline p-1">
                    {views.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setView(v.id)}
                        aria-pressed={view === v.id}
                        className={`relative rounded-full px-3 py-1.5 label-xs transition-colors duration-300 ${
                          view === v.id ? 'text-ink-900' : 'text-ink-500 hover:text-ink-900'
                        }`}
                      >
                        {view === v.id && (
                          <motion.span
                            layoutId="view-pill"
                            aria-hidden
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-shell-300/70"
                          />
                        )}
                        <span className="relative">{v.label}</span>
                      </button>
                    ))}
                  </div>
                </LayoutGroup>
              </div>
            </div>

            {visible.length === 0 ? (
              <EmptyState title="Nothing here yet" className="mt-16">
                We have not published anything in this category. Try another filter.
              </EmptyState>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${view}-${active}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease }}
                  className="mt-16"
                >
                  {view === 'index' ? (
                    <ProjectIndex projects={visible} />
                  ) : (
                    <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2">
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
                </motion.div>
              </AnimatePresence>
            )}
          </>
        )}
      </section>
    </>
  )
}
