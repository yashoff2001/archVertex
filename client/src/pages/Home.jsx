import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useFetch } from '../lib/useFetch'
import { site } from '../config'
import { Button, ErrorState, Eyebrow, Figure, Reveal, SectionHeading, Spinner } from '../components/ui'
import { ProjectCard } from '../components/ProjectCard'
import { Icon } from '../components/Icon'
import { HeroMarker } from '../lib/hero'

const stats = [
  { value: '14', label: 'Years in practice' },
  { value: '90+', label: 'Projects delivered' },
  { value: '4', label: 'Design awards' },
  { value: '100%', label: 'In-house detailing' },
]

export default function Home() {
  const featured = useFetch(() => api.projects({ featured: true }), [])
  const services = useFetch(() => api.services(), [])

  return (
    <>
      <Hero />

      {/* ---------------------------------------------------- Intro + stats */}
      <section className="shell-grid py-24 lg:py-32">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-7">
            <Eyebrow>The studio</Eyebrow>
            <h2 className="mt-6 text-3xl leading-[1.15] font-light sm:text-4xl lg:text-[2.9rem]">
              We design buildings that get better with use, not worse.
            </h2>
            <div className="mt-8 flex flex-col gap-5 text-base leading-relaxed text-ink-500 sm:text-lg">
              <p>
                Terra Atelier was founded in {site.founded} on a straightforward conviction: that a
                building should be shaped by its site, its climate and the people who will actually
                live in it — in that order, and before anything else.
              </p>
              <p>
                We work in a narrow range of materials and a wide range of scales, from a
                thousand-square-foot studio on a ridge to sixty-four homes around a shared green.
                Every project is detailed in-house, and we stay on site until it is finished.
              </p>
            </div>
            <Button to="/studio" variant="outline" className="mt-10 group">
              Meet the studio
              <Icon name="arrow" className="h-4 w-4 transition-transform duration-300 ease-soft group-hover:translate-x-1" />
            </Button>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-5">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-4xl bg-ink-900/10">
              {stats.map((s) => (
                <div key={s.label} className="bg-shell-100 p-7 sm:p-8">
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <span className="block font-display text-4xl font-light text-clay-600 sm:text-5xl">
                      {s.value}
                    </span>
                    <span className="mt-2 block text-xs uppercase tracking-[0.14em] text-ink-500">
                      {s.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------- Featured projects */}
      <section className="shell-grid py-12 lg:py-16">
        <Reveal className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading
            eyebrow="Selected work"
            title="Recent projects"
            lead="A cross-section of what the studio has been building — homes, reuse and civic work."
          />
          <Button to="/projects" variant="ghost" className="group shrink-0">
            All projects
            <Icon name="arrow" className="h-4 w-4 transition-transform duration-300 ease-soft group-hover:translate-x-1" />
          </Button>
        </Reveal>

        <div className="mt-14">
          {featured.loading && <Spinner label="Loading projects" />}
          {featured.error && <ErrorState error={featured.error} onRetry={featured.reload} />}
          {featured.data && (
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {featured.data.map((p, i) => (
                <Reveal key={p.id} delay={i * 90}>
                  <ProjectCard project={p} priority={i === 0} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------- Services */}
      <section className="mt-24 bg-shell-200/70 py-24 lg:mt-32 lg:py-32">
        <div className="shell-grid">
          <Reveal>
            <SectionHeading
              eyebrow="What we do"
              title="From first sketch to final inspection"
              lead="Six overlapping disciplines, all run by the same team that drew the building."
            />
          </Reveal>

          <div className="mt-14">
            {services.loading && <Spinner label="Loading services" />}
            {services.error && <ErrorState error={services.error} onRetry={services.reload} />}
            {services.data && (
              <div className="grid gap-px overflow-hidden rounded-4xl bg-ink-900/10 sm:grid-cols-2 lg:grid-cols-3">
                {services.data.map((s, i) => (
                  <Reveal key={s.id} delay={i * 60} className="bg-shell-100">
                    <Link
                      to="/services"
                      className="group flex h-full flex-col gap-4 p-8 transition-colors duration-300 hover:bg-shell-50 lg:p-10"
                    >
                      <span className="w-fit rounded-2xl bg-clay-500/10 p-3 text-clay-600 transition-colors duration-300 group-hover:bg-clay-500 group-hover:text-shell-50">
                        <Icon name={s.icon} className="h-6 w-6" />
                      </span>
                      <h3 className="text-xl font-light">{s.title}</h3>
                      <p className="text-sm leading-relaxed text-ink-500">{s.summary}</p>
                    </Link>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <ApproachBand />
      <ContactCta />
    </>
  )
}

/* ------------------------------------------------------------------ Hero */

function Hero() {
  return (
    <section className="relative flex min-h-[92svh] items-end overflow-hidden">
      <HeroMarker />
      <Figure
        src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2400&q=80"
        alt="Clay Court House — rammed-earth walls around a central courtyard"
        priority
        fill
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink-900/90 via-ink-900/55 to-ink-900/45" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink-900/75 via-ink-900/25 to-transparent" />

      <div className="shell-grid relative pb-20 pt-40 sm:pb-24">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-shell-200/80">
            <span aria-hidden className="h-px w-6 bg-clay-400" />
            Architecture & Interiors · San Francisco
          </p>

          <h1 className="mt-7 font-display text-[2.75rem] leading-[1.05] font-light text-shell-50 sm:text-6xl lg:text-7xl">
            Buildings made of
            <span className="block text-clay-400 italic">earth, timber and patience.</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-relaxed text-shell-200/85 sm:text-lg">
            {site.descriptor} We work slowly, in few materials, and stay on site until the
            last detail is right.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Button to="/projects" size="lg">View our work</Button>
            <Button to="/contact" size="lg" variant="outline" className="border-shell-200/40 text-shell-50 hover:border-clay-400 hover:text-clay-400">
              Start a project
            </Button>
          </div>
        </div>

        <p className="mt-16 text-xs uppercase tracking-[0.14em] text-shell-200/50">
          Above — Clay Court House, Sonoma
        </p>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- Approach */

const principles = [
  {
    n: '01',
    title: 'Site first',
    body: 'We spend the first weeks on the ground: light, wind, slope, neighbours, the trees worth keeping. The plan follows from what we find.',
  },
  {
    n: '02',
    title: 'Few materials, well used',
    body: 'A short palette, honestly detailed, ages better than a long one. We would rather specify three things properly than thirty things approximately.',
  },
  {
    n: '03',
    title: 'Low energy by geometry',
    body: 'Orientation, mass and shading do most of the work before any plant is specified. The cheapest kilowatt-hour is the one the building never needs.',
  },
  {
    n: '04',
    title: 'Present until handover',
    body: 'The drawings are half the job. We review shop drawings, walk the site weekly and defend the design against the small compromises of construction.',
  },
]

function ApproachBand() {
  return (
    <section className="shell-grid py-24 lg:py-32">
      <Reveal>
        <SectionHeading eyebrow="How we work" title="Four things we do on every project" />
      </Reveal>

      <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:gap-x-16 lg:gap-y-14">
        {principles.map((p, i) => (
          <Reveal as="li" key={p.n} delay={i * 80} className="border-t hairline pt-7">
            <span className="font-display text-sm text-clay-600">{p.n}</span>
            <h3 className="mt-3 text-2xl font-light">{p.title}</h3>
            <p className="mt-3 text-base leading-relaxed text-ink-500">{p.body}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}

/* ------------------------------------------------------------------- CTA */

export function ContactCta() {
  return (
    <section className="shell-grid">
      <Reveal className="relative overflow-hidden rounded-5xl bg-olive-600 px-8 py-20 text-center sm:px-16 lg:py-28">
        <div
          aria-hidden
          className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-olive-400/25 blur-3xl"
        />
        <div className="relative">
          <Eyebrow className="text-shell-200/70 justify-center">Next step</Eyebrow>
          <h2 className="mx-auto mt-6 max-w-2xl text-3xl leading-[1.15] font-light text-shell-50 sm:text-4xl lg:text-[2.75rem]">
            Tell us about the site, and what you want to do with it.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-shell-200/80">
            Every project starts with a conversation and a walk around the plot. No fee,
            no obligation, and we will tell you honestly if we are the wrong studio for it.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button to="/contact" size="lg" className="bg-shell-50 text-ink-900 hover:bg-shell-200">
              Get in touch
            </Button>
            <Button
              href={`mailto:${site.email}`}
              size="lg"
              variant="outline"
              className="border-shell-200/40 text-shell-50 hover:border-shell-50 hover:text-shell-50"
            >
              <Icon name="mail" className="h-4 w-4" />
              {site.email}
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
