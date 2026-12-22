import { useLayoutEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { useFetch } from '../lib/useFetch'
import { Button, ErrorState, Eyebrow, Figure, Reveal, Spinner } from '../components/ui'
import { Prose } from '../components/Prose'
import { Icon } from '../components/Icon'
import { HeroMarker } from '../lib/hero'
import { parallax, rise, settleImage } from '../lib/motion'
import { ContactCta } from './Home'

export default function ProjectDetail() {
  const { slug } = useParams()
  const { data: project, error, loading, reload } = useFetch(() => api.project(slug), [slug])
  const others = useFetch(() => api.projects(), [])

  const sectionRef = useRef(null)
  const imageRef = useRef(null)
  const contentRef = useRef(null)

  // The hero only exists once the project has loaded, so both effects are
  // keyed on it; before that the refs are empty and the helpers no-op.
  useLayoutEffect(() => {
    const items = contentRef.current?.querySelectorAll('[data-rise]')
    return rise(Array.from(items ?? []), { delay: 120, gap: 140 })
  }, [project])

  useLayoutEffect(() => {
    const stopSettle = settleImage(imageRef.current, { from: 1.22, to: 1.1 })
    const stopParallax = parallax(imageRef.current, { trigger: sectionRef.current, distance: '4%' })
    return () => {
      stopSettle()
      stopParallax()
    }
  }, [project])

  if (loading) return <div className="pt-44"><Spinner label="Loading project" /></div>

  if (error) {
    return (
      <div className="shell-grid pb-24 pt-44">
        <ErrorState error={error} onRetry={error.status === 404 ? undefined : reload} />
        <div className="mt-8 text-center">
          <Button to="/projects" variant="outline">Back to all projects</Button>
        </div>
      </div>
    )
  }

  const facts = [
    ['Location', project.location],
    ['Year', project.year ? String(project.year) : ''],
    ['Client', project.client],
    ['Scale', project.area],
    ['Type', project.category],
  ].filter(([, v]) => v)

  const related = (others.data ?? []).filter((p) => p.slug !== project.slug).slice(0, 3)

  return (
    <>
      {/* -------------------------------------------------------- Hero */}
      <section ref={sectionRef} className="relative flex min-h-[72svh] items-end overflow-hidden">
        <HeroMarker />
        <div ref={imageRef} className="absolute inset-0">
          <Figure src={project.heroImageUrl} alt={project.title} priority fill />
        </div>
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink-900/92 via-ink-900/50 to-ink-900/30" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink-900/70 via-transparent to-transparent" />

        <div ref={contentRef} className="shell-grid relative pb-16 pt-40">
          <Link data-rise
            to="/projects"
            className="group inline-flex items-center gap-2 label-xs text-shell-200/70 transition-colors hover:text-shell-50"
          >
            <Icon name="arrow" className="h-4 w-4 rotate-180 transition-transform duration-500 ease-out-expo group-hover:-translate-x-1.5" />
            All projects
          </Link>
          <h1
            data-rise
            className="display mt-6 max-w-5xl text-[2.75rem] text-shell-50 sm:text-[4rem] lg:text-[5rem]"
          >
            {project.title}
          </h1>
          <p
            data-rise
            className="mt-6 max-w-2xl text-base leading-relaxed text-shell-200/80 sm:text-[1.0625rem]"
          >
            {project.summary}
          </p>
        </div>
      </section>

      {/* ------------------------------------------------ Facts + story */}
      <section className="shell-grid py-20 lg:py-28">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-4">
            <Eyebrow>Project facts</Eyebrow>
            <dl className="mt-7 flex flex-col border-t hairline">
              {facts.map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-6 border-b hairline py-4">
                  <dt className="label-xs text-ink-500">{label}</dt>
                  <dd className="text-right text-sm font-medium text-ink-900">{value}</dd>
                </div>
              ))}
            </dl>
            <Button to="/contact" variant="outline" size="sm" className="mt-8">
              Discuss a similar project
              <Icon name="arrow" className="h-4 w-4 transition-transform duration-300 ease-soft group-hover/btn:translate-x-1" />
            </Button>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-8">
            <Prose text={project.description} size="lg" />
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------------- Gallery */}
      {project.images?.length > 0 && (
        <section className="shell-grid pb-8">
          <div className="flex flex-col gap-10 lg:gap-16">
            {project.images.map((img, i) => (
              <Reveal key={img.id} delay={40}>
                <figure>
                  <Figure
                    src={img.url}
                    alt={img.caption || `${project.title} — image ${i + 1}`}
                    ratio={i % 2 === 0 ? 'aspect-[16/10]' : 'aspect-[4/3]'}
                    className={`rounded-4xl ${i % 2 === 1 ? 'lg:ml-[12%]' : 'lg:mr-[12%]'}`}
                  />
                  {img.caption && (
                    <figcaption className={`mt-4 text-sm text-ink-500 ${i % 2 === 1 ? 'lg:ml-[12%]' : ''}`}>
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* --------------------------------------------------------- Related */}
      {related.length > 0 && (
        <section className="shell-grid py-24">
          <Reveal className="flex flex-wrap items-end justify-between gap-6 border-t hairline pt-12">
            <h2 className="text-2xl font-light sm:text-3xl">More from the studio</h2>
            <Button to="/projects" variant="ghost" size="sm">
              All projects
              <Icon name="arrow" className="h-4 w-4 transition-transform duration-300 ease-soft group-hover/btn:translate-x-1" />
            </Button>
          </Reveal>

          <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p, i) => (
              <Reveal key={p.id} delay={i * 80}>
                <ProjectCardLazy project={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <ContactCta />
    </>
  )
}

/* Kept local to avoid a circular import with ProjectCard's own module graph. */
function ProjectCardLazy({ project }) {
  return (
    <article className="group">
      <Link to={`/projects/${project.slug}`} className="block">
        <Figure
          src={project.heroImageUrl}
          alt={project.title}
          className="rounded-3xl"
          imgClassName="transition-transform duration-[900ms] ease-soft group-hover:scale-[1.04]"
        />
        <h3 className="mt-5 text-lg font-light transition-colors group-hover:text-clay-600">
          {project.title}
        </h3>
        <p className="mt-1 text-sm text-ink-500">
          {project.location} · {project.year}
        </p>
      </Link>
    </article>
  )
}
