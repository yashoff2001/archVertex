import { api } from '../lib/api'
import { useFetch } from '../lib/useFetch'
import { site } from '../config'
import { PageHeader } from '../components/PageHeader'
import { ErrorState, Eyebrow, Figure, Reveal, SectionHeading, Spinner } from '../components/ui'
import { Icon } from '../components/Icon'
import { ContactCta } from './Home'

const beliefs = [
  'A plan should be legible to someone who has never seen a drawing before.',
  'Daylight is the cheapest material available and the one most often wasted.',
  'If a detail cannot be built by a competent local trade, it is the wrong detail.',
  'Keeping an existing building is almost always the lower-carbon option.',
]

export default function Studio() {
  const team = useFetch(() => api.team(), [])

  return (
    <>
      <PageHeader
        eyebrow="The studio"
        title="Fourteen people, one studio floor, a great many samples."
        lead={`${site.name} has worked from the same converted warehouse on Bryant Street since ${site.founded}. We keep the practice small on purpose — every project has a partner on it from the first site visit to handover.`}
      />

      {/* --------------------------------------------------------- Images */}
      <section className="shell-grid pb-24">
        <Reveal className="grid gap-6 sm:grid-cols-12">
          <Figure
            src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=80"
            alt="The studio floor on Bryant Street"
            ratio="aspect-[4/3] sm:aspect-[16/11]"
            priority
            className="rounded-4xl sm:col-span-8"
          />
          <Figure
            src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80"
            alt="Material samples and models"
            ratio="aspect-[4/3] sm:aspect-[4/5]"
            className="rounded-4xl sm:col-span-4"
          />
        </Reveal>
      </section>

      {/* -------------------------------------------------------- Beliefs */}
      <section className="border-y hairline bg-shell-200/60 py-24 lg:py-32">
        <div className="shell-grid grid gap-14 lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-5">
            <Eyebrow>What we believe</Eyebrow>
            <h2 className="display mt-6 text-[2.125rem] sm:text-[2.75rem]">
              Four opinions we hold fairly firmly
            </h2>
            <p className="mt-5 text-base leading-relaxed text-ink-500">
              They are not original, and we did not arrive at them cleverly. We arrived at
              them by getting things wrong on site and taking notes.
            </p>
          </Reveal>

          <ul className="lg:col-span-7 lg:pt-4">
            {beliefs.map((b, i) => (
              <Reveal as="li" key={b} delay={i * 80} className="flex items-baseline gap-5 border-b hairline py-6 first:border-t">
                <span aria-hidden className="label-xs shrink-0 text-clay-600">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="display text-[1.375rem] leading-snug sm:text-[1.5rem]">{b}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ----------------------------------------------------------- Team */}
      <section className="shell-grid py-24 lg:py-32">
        <Reveal>
          <SectionHeading
            eyebrow="People"
            title="Partners and associates"
            lead="The people who will be on your project. Email them directly — we do not route enquiries through a general inbox."
          />
        </Reveal>

        <div className="mt-16">
          {team.loading && <Spinner label="Loading the team" />}
          {team.error && <ErrorState error={team.error} onRetry={team.reload} />}

          {team.data && (
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
              {team.data.map((m, i) => (
                <Reveal key={m.id} delay={i * 80} className="group">
                  <Figure
                    src={m.photoUrl}
                    alt={m.name}
                    ratio="aspect-[4/5]"
                    className="rounded-3xl"
                    imgClassName="grayscale transition-all duration-700 ease-out-expo group-hover:scale-[1.03] group-hover:grayscale-0"
                  />
                  <h3 className="display mt-5 text-[1.3125rem]">{m.name}</h3>
                  <p className="mt-1 label-xs text-clay-600">{m.role}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-500">{m.bio}</p>
                  {m.email && (
                    <a
                      href={`mailto:${m.email}`}
                      className="mt-4 inline-flex items-center gap-2 text-sm text-ink-700 transition-colors hover:text-ink-900"
                    >
                      <Icon name="mail" className="h-4 w-4" />
                      <span className="link-rule">Email</span>
                    </a>
                  )}
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <ContactCta />
    </>
  )
}
