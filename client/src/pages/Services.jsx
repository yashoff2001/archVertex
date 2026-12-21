import { api } from '../lib/api'
import { useFetch } from '../lib/useFetch'
import { PageHeader } from '../components/PageHeader'
import { ErrorState, Reveal, Spinner } from '../components/ui'
import { Prose } from '../components/Prose'
import { Icon } from '../components/Icon'
import { ContactCta } from './Home'

const phases = [
  { label: 'Stage 1', title: 'Appraisal', body: 'Site visit, feasibility, planning constraints and a realistic budget range. Two to four weeks.' },
  { label: 'Stage 2', title: 'Concept design', body: 'Sketch options, massing models and a material direction. We present three routes and recommend one.' },
  { label: 'Stage 3', title: 'Developed design', body: 'The chosen scheme resolved in plan, section and detail. Consultants appointed, permissions submitted.' },
  { label: 'Stage 4', title: 'Technical design', body: 'Full construction information, specification and schedules. Tendered to three or four contractors.' },
  { label: 'Stage 5', title: 'Construction', body: 'Weekly site inspections, shop-drawing review, variation control and handover documentation.' },
]

export default function Services() {
  const { data, error, loading, reload } = useFetch(() => api.services(), [])

  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="What we do, and how"
        lead="Six disciplines run by one team. Most clients come to us for one of them and end up using three."
      />

      <section className="shell-grid pb-8">
        {loading && <Spinner label="Loading services" />}
        {error && <ErrorState error={error} onRetry={reload} />}

        {data && (
          <div className="flex flex-col">
            {data.map((s, i) => (
              <Reveal key={s.id} delay={40}>
                <article className="grid gap-8 border-t hairline py-12 lg:grid-cols-12 lg:gap-16 lg:py-16">
                  <div className="lg:col-span-4">
                    <div className="flex items-start gap-5">
                      <span className="shrink-0 rounded-2xl bg-clay-500/10 p-3.5 text-clay-600">
                        <Icon name={s.icon} className="h-6 w-6" />
                      </span>
                      <div>
                        <span className="font-display text-sm text-ink-500">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <h2 className="mt-1 text-2xl font-light sm:text-[1.75rem]">{s.title}</h2>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-8">
                    <p className="text-lg leading-relaxed text-ink-900">{s.summary}</p>
                    {s.description && <Prose text={s.description} className="mt-5" />}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* -------------------------------------------------------- Process */}
      <section className="mt-16 bg-shell-200/70 py-24 lg:py-32">
        <div className="shell-grid">
          <Reveal>
            <h2 className="max-w-2xl text-3xl leading-[1.15] font-light sm:text-4xl">
              A typical project, stage by stage
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-500 sm:text-lg">
              Timescales vary with scale and planning, but the shape of the work is consistent.
              You will always know which stage we are in and what the next one needs from you.
            </p>
          </Reveal>

          <ol className="mt-16 grid gap-px overflow-hidden rounded-4xl bg-ink-900/10 sm:grid-cols-2 lg:grid-cols-5">
            {phases.map((p, i) => (
              <Reveal as="li" key={p.label} delay={i * 70} className="flex flex-col gap-3 bg-shell-100 p-7">
                <span className="text-xs uppercase tracking-[0.16em] text-clay-600">{p.label}</span>
                <h3 className="text-lg font-light">{p.title}</h3>
                <p className="text-sm leading-relaxed text-ink-500">{p.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <div className="mt-24">
        <ContactCta />
      </div>
    </>
  )
}
