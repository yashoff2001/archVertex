import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { parallax, rise, scrollCue, settleImage } from '../lib/motion'
import { useFetch } from '../lib/useFetch'
import { site } from '../config'
import { Blueprint, Button, Counter, ErrorState, Eyebrow, Figure, Reveal, Rule, SectionHeading, Spinner } from '../components/ui'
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
            <h2 className="display mt-6 text-[2.125rem] sm:text-[2.75rem] lg:text-[3.25rem]">
              We design buildings that get better with use, not worse.
            </h2>
            <div className="mt-8 flex flex-col gap-5 text-base leading-relaxed text-ink-500 sm:text-[1.0625rem]">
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
            <Button to="/studio" variant="outline" className="mt-10">
              Meet the studio
              <Icon name="arrow" className="h-4 w-4 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-1" />
            </Button>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-5">
            <dl className="relative grid grid-cols-2 overflow-hidden rounded-4xl border hairline bg-shell-50">
              <Blueprint lines={false} className="inset-0 h-full w-full opacity-[0.6]" />
              {stats.map((s, i) => (
                <div
                  key={s.label}
                  className={`relative p-7 sm:p-8 ${i % 2 === 0 ? 'border-r hairline' : ''} ${
                    i < 2 ? 'border-b hairline' : ''
                  }`}
                >
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <Counter
                      value={s.value}
                      className="display block text-[2.75rem] text-ink-900 sm:text-[3.25rem]"
                    />
                    <span className="mt-2 block label-xs text-ink-500">{s.label}</span>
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
          <Button to="/projects" variant="ghost" className="shrink-0">
            All projects
            <Icon name="arrow" className="h-4 w-4 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-1" />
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
      <section className="mt-24 border-y hairline bg-shell-200/60 py-24 lg:mt-32 lg:py-32">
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
              <div className="grid gap-px overflow-hidden rounded-4xl bg-ink-900/8 ring-1 ring-ink-900/8 sm:grid-cols-2 lg:grid-cols-3">
                {services.data.map((s, i) => (
                  // The cell keeps its own background so the divider grid
                  // never shows through while the contents are fading in.
                  <div key={s.id} className="bg-shell-50">
                    <Reveal delay={i * 60} className="h-full">
                    <Link
                      to="/services"
                      className="group flex h-full flex-col gap-4 p-8 transition-colors duration-500 hover:bg-shell-100 lg:p-10"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border hairline text-ink-900 transition-all duration-500 ease-out-expo group-hover:border-ink-900 group-hover:bg-ink-900 group-hover:text-shell-50">
                        <Icon name={s.icon} className="h-5 w-5" />
                      </span>
                      <h3 className="display text-[1.375rem]">{s.title}</h3>
                      <p className="text-sm leading-relaxed text-ink-500">{s.summary}</p>
                      <span className="mt-auto flex items-center gap-2 pt-4 label-xs text-ink-500 transition-colors duration-300 group-hover:text-clay-600">
                        Learn more
                        <Icon name="arrow" className="h-3.5 w-3.5 transition-transform duration-500 ease-out-expo group-hover:translate-x-1" />
                      </span>
                    </Link>
                    </Reveal>
                  </div>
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
  const sectionRef = useRef(null)
  const imageRef = useRef(null)
  const contentRef = useRef(null)
  const cueRef = useRef(null)

  // Hero copy rises in sequence as soon as the page paints.
  useLayoutEffect(() => {
    const items = contentRef.current?.querySelectorAll('[data-rise]')
    return rise(Array.from(items ?? []), { delay: 140, gap: 130 })
  }, [])

  // The photograph settles out of an overscale, then drifts with the scroll.
  // It keeps a little scale in hand so the parallax never exposes an edge.
  useLayoutEffect(() => {
    const stopSettle = settleImage(imageRef.current, { from: 1.22, to: 1.1 })
    const stopParallax = parallax(imageRef.current, {
      trigger: sectionRef.current,
      distance: '4%',
    })
    return () => {
      stopSettle()
      stopParallax()
    }
  }, [])

  // Travelling tick in the scroll cue.
  useLayoutEffect(() => scrollCue(cueRef.current), [])

  return (
    <section ref={sectionRef} className="relative flex min-h-[94svh] flex-col justify-end overflow-hidden">
      <HeroMarker />
      <div ref={imageRef} className="absolute inset-0">
        <Figure
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2400&q=80"
          alt="Clay Court House — rammed-earth walls around a central courtyard"
          priority
          fill
        />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink-900/92 via-ink-900/45 to-ink-900/35" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink-900/70 via-transparent to-transparent" />

      <div ref={contentRef} className="shell-grid relative pb-14 pt-40">
        <div className="max-w-4xl">
          <p
            data-rise
            className="inline-flex items-center gap-3 label-xs text-shell-200/75"
          >
            <span aria-hidden className="h-1 w-1 rounded-full bg-clay-400" />
            Architecture &amp; Interiors · San Francisco
          </p>

          <h1
            data-rise
            className="display mt-7 text-[3rem] text-shell-50 sm:text-[4.5rem] lg:text-[5.75rem]"
          >
            Buildings made of
            <span className="block text-clay-400 italic">earth, timber and patience.</span>
          </h1>

          <p
            data-rise
            className="mt-7 max-w-xl text-base leading-relaxed text-shell-200/80 sm:text-[1.0625rem]"
          >
            {site.descriptor} We work slowly, in few materials, and stay on site until the
            last detail is right.
          </p>

          <div
            data-rise
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <Button to="/projects" size="lg" variant="invert">
              View our work
              <Icon name="arrow" className="h-4 w-4 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-1" />
            </Button>
            <Button
              to="/contact"
              size="lg"
              variant="outlineLight"
            >
              Start a project
            </Button>
          </div>
        </div>

        {/* Caption + scroll cue sit on the same baseline rule. */}
        <div
          data-rise
          className="mt-16 flex items-center justify-between gap-6 border-t border-shell-200/15 pt-6"
        >
          <p className="label-xs text-shell-200/50">Above — Clay Court House, Sonoma</p>
          <span className="flex items-center gap-3 label-xs text-shell-200/50">
            Scroll
            <span aria-hidden className="relative block h-8 w-px overflow-hidden bg-shell-200/25">
              <span ref={cueRef} className="absolute inset-x-0 top-0 h-3 bg-clay-400" />
            </span>
          </span>
        </div>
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
          <Reveal as="li" key={p.n} delay={i * 80} className="group">
            <Rule />
            <span className="mt-6 block label-xs text-clay-600">{p.n}</span>
            <h3 className="display mt-3 text-[1.75rem]">{p.title}</h3>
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
      <Reveal className="relative overflow-hidden rounded-5xl bg-ink-900 px-8 py-20 text-center sm:px-16 lg:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-olive-400/18 blur-[110px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -left-24 h-[26rem] w-[26rem] rounded-full bg-clay-500/14 blur-[110px]"
        />
        {/* Faint drawing grid over the ink panel, so the CTA reads as a sheet
            rather than a flat block of colour. */}
        <Blueprint
          tone="light"
          className="inset-0 h-full w-full opacity-[0.18] [mask-image:radial-gradient(75%_75%_at_50%_50%,#000,transparent)]"
        />

        <div className="relative">
          <Eyebrow className="justify-center text-shell-200/60">Next step</Eyebrow>
          <h2 className="display mx-auto mt-6 max-w-3xl text-[2.25rem] text-shell-50 sm:text-[3rem] lg:text-[3.5rem]">
            Tell us about the site, and what you want to do with it.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-shell-200/70">
            Every project starts with a conversation and a walk around the plot. No fee,
            no obligation, and we will tell you honestly if we are the wrong studio for it.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button to="/contact" size="lg" variant="invert">
              Get in touch
              <Icon name="arrow" className="h-4 w-4 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-1" />
            </Button>
            <Button
              href={`mailto:${site.email}`}
              size="lg"
              variant="outlineLight"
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
