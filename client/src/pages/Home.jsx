import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { api } from '../lib/api'
import { useFetch } from '../lib/useFetch'
import { parallax, rise, scrollCue, settleImage } from '../lib/motion'
import { site } from '../config'
import {
  Blueprint,
  Button,
  Counter,
  ErrorState,
  Eyebrow,
  Figure,
  Reveal,
  Rule,
  Spinner,
} from '../components/ui'
import { Magnetic, Marquee, SplitHeading } from '../components/motion'
import { ProjectIndex } from '../components/ProjectIndex'
import { Icon } from '../components/Icon'
import { HeroMarker } from '../lib/hero'

const stats = [
  { value: '14', label: 'Years in practice' },
  { value: '90+', label: 'Projects delivered' },
  { value: '4', label: 'Design awards' },
  { value: '100%', label: 'In-house detailing' },
]

/* The band under the hero: what the studio actually builds with. */
const materials = [
  'Rammed earth',
  'Cross-laminated timber',
  'Lime plaster',
  'Reclaimed brick',
  'Board-marked concrete',
  'Oak',
  'Hempcrete',
  'Patinated zinc',
]

export default function Home() {
  const featured = useFetch(() => api.projects({ featured: true }), [])
  const services = useFetch(() => api.services(), [])

  return (
    <>
      <Hero />

      <Marquee
        items={materials}
        className="border-y hairline bg-shell-100 label-xs text-ink-500"
      />

      <Intro />

      {/* ------------------------------------------------- Featured projects */}
      <section className="bg-ink-900 py-24 lg:py-32">
        <div className="shell-grid">
          <Reveal className="flex flex-wrap items-end justify-between gap-8">
            <div className="flex max-w-2xl flex-col gap-5">
              <Eyebrow className="text-shell-200/60">Selected work</Eyebrow>
              <SplitHeading
                whenInView
                className="display text-[2.125rem] text-shell-50 sm:text-[2.75rem] lg:text-[3.25rem]"
              >
                Recent projects
              </SplitHeading>
              <p className="max-w-xl text-base leading-relaxed text-shell-200/65 sm:text-[1.0625rem]">
                A cross-section of what the studio has been building — homes, reuse and
                civic work. Hover a line to see it.
              </p>
            </div>
            <Button to="/projects" variant="outlineLight" className="shrink-0">
              All projects
              <Icon name="arrow" className="h-4 w-4 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-1" />
            </Button>
          </Reveal>

          <div className="mt-14">
            {featured.loading && <Spinner label="Loading projects" />}
            {featured.error && <ErrorState error={featured.error} onRetry={featured.reload} />}
            {featured.data && <ProjectIndex projects={featured.data} onDark />}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- Services */}
      <section className="border-b hairline py-24 lg:py-32">
        <div className="shell-grid">
          <Reveal>
            <Eyebrow>What we do</Eyebrow>
            <SplitHeading
              whenInView
              className="display mt-5 max-w-2xl text-[2.125rem] sm:text-[2.75rem] lg:text-[3.25rem]"
            >
              From first sketch to final inspection
            </SplitHeading>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-500 sm:text-[1.0625rem]">
              Six overlapping disciplines, all run by the same team that drew the building.
            </p>
          </Reveal>

          <div className="mt-14">
            {services.loading && <Spinner label="Loading services" />}
            {services.error && <ErrorState error={services.error} onRetry={services.reload} />}
            {services.data && <ServiceRows services={services.data} />}
          </div>
        </div>
      </section>

      <Approach />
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
  const reduced = useReducedMotion()

  // Hero copy rises in sequence as soon as the page paints. The headline
  // is left out: it reveals line by line through SplitHeading.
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

  useLayoutEffect(() => scrollCue(cueRef.current), [])

  // The copy lifts and fades as the hero scrolls away, so the band below
  // arrives on a clean frame rather than sliding under live text.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -90])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0])

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[94svh] flex-col justify-end overflow-hidden"
    >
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

      <motion.div
        ref={contentRef}
        style={reduced ? undefined : { y: copyY, opacity: copyOpacity }}
        className="shell-grid relative pb-14 pt-40"
      >
        <div className="max-w-4xl">
          <p data-rise className="inline-flex items-center gap-3 label-xs text-shell-200/75">
            <span aria-hidden className="h-1 w-1 rounded-full bg-clay-400" />
            Architecture &amp; Interiors · San Francisco
          </p>

          <SplitHeading
            as="h1"
            delay={260}
            gap={110}
            className="display mt-7 text-[3rem] text-shell-50 sm:text-[4.5rem] lg:text-[5.75rem]"
          >
            Buildings made of
            <span className="block text-clay-400 italic">earth, timber and patience.</span>
          </SplitHeading>

          <p data-rise className="mt-7 max-w-xl text-base leading-relaxed text-shell-200/80 sm:text-[1.0625rem]">
            {site.descriptor} We work slowly, in few materials, and stay on site until the
            last detail is right.
          </p>

          <div data-rise className="mt-10 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Button to="/projects" size="lg" variant="invert">
                View our work
                <Icon name="arrow" className="h-4 w-4 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-1" />
              </Button>
            </Magnetic>
            <Magnetic strength={0.25}>
              <Button to="/contact" size="lg" variant="outlineLight">
                Start a project
              </Button>
            </Magnetic>
          </div>
        </div>

        {/* Caption + scroll cue sit on the same baseline rule. */}
        <div data-rise className="mt-16 flex items-center justify-between gap-6 border-t border-shell-200/15 pt-6">
          <p className="label-xs text-shell-200/50">Above — Clay Court House, Sonoma</p>
          <span className="flex items-center gap-3 label-xs text-shell-200/50">
            Scroll
            <span aria-hidden className="relative block h-8 w-px overflow-hidden bg-shell-200/25">
              <span ref={cueRef} className="absolute inset-x-0 top-0 h-3 bg-clay-400" />
            </span>
          </span>
        </div>
      </motion.div>
    </section>
  )
}

/* ----------------------------------------------------------------- Intro */

function Intro() {
  return (
    <section className="shell-grid py-24 lg:py-32">
      <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-7">
          <Reveal>
            <Eyebrow>The studio</Eyebrow>
          </Reveal>
          <SplitHeading
            whenInView
            className="display mt-6 text-[2.125rem] sm:text-[2.75rem] lg:text-[3.25rem]"
          >
            We design buildings that get better with use, not worse.
          </SplitHeading>
          <Reveal delay={120}>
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
            <Magnetic className="mt-10">
              <Button to="/studio" variant="outline">
                Meet the studio
                <Icon name="arrow" className="h-4 w-4 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-1" />
              </Button>
            </Magnetic>
          </Reveal>
        </div>

        {/* The figures read as a column of entries rather than a boxed grid. */}
        <Reveal delay={160} className="lg:col-span-5" childSelector="[data-stat]" childStagger={110}>
          <dl className="relative">
            <Blueprint
              lines={false}
              className="inset-0 h-full w-full opacity-40 [mask-image:linear-gradient(to_bottom,#000,transparent)]"
            />
            {stats.map((s) => (
              <div
                key={s.label}
                data-stat
                className="relative flex items-baseline justify-between gap-6 border-b hairline py-6 first:border-t"
              >
                <dt className="label-xs text-ink-500">{s.label}</dt>
                <dd>
                  <Counter value={s.value} className="display text-[2.5rem] text-ink-900 sm:text-[3rem]" />
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- Services */

/**
 * The six disciplines as rows that open on hover: the number and title
 * stay, the summary and the arrow slide in. Each row is a link, so the
 * keyboard gets the same treatment through :focus-within.
 */
function ServiceRows({ services }) {
  return (
    <ol>
      {services.map((s, i) => (
        <Reveal as="li" key={s.id} delay={Math.min(i, 4) * 60}>
          <Link
            to="/services"
            className="group relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-5 border-t hairline py-7 transition-colors duration-500 sm:gap-8 sm:py-8"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 -inset-y-px origin-left scale-x-0 bg-ink-900/[0.035] transition-transform duration-500 ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100"
            />
            <span className="relative label-xs text-clay-600">{String(i + 1).padStart(2, '0')}</span>

            <span className="relative flex min-w-0 flex-col gap-2 lg:flex-row lg:items-baseline lg:gap-10">
              <h3 className="display shrink-0 text-[1.5rem] transition-transform duration-500 ease-out-expo group-hover:translate-x-2 sm:text-[1.875rem] lg:w-[18rem]">
                {s.title}
              </h3>
              <p className="max-w-xl text-sm leading-relaxed text-ink-500 lg:opacity-60 lg:transition-opacity lg:duration-500 lg:group-hover:opacity-100">
                {s.summary}
              </p>
            </span>

            <span className="relative flex h-10 w-10 items-center justify-center rounded-full border hairline text-ink-500 transition-all duration-500 ease-out-expo group-hover:border-ink-900 group-hover:bg-ink-900 group-hover:text-shell-50">
              <Icon name={s.icon} className="h-4 w-4" />
            </span>
          </Link>
        </Reveal>
      ))}
    </ol>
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

/**
 * The four principles, read against a heading that stays put while they
 * scroll. A rail on the left fills with scroll progress through the
 * section, so the reader can see how far through the argument they are.
 */
function Approach() {
  const sectionRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.8', 'end 0.6'],
  })

  return (
    <section ref={sectionRef} className="shell-grid py-24 lg:py-32">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <Eyebrow>How we work</Eyebrow>
            </Reveal>
            <SplitHeading
              whenInView
              className="display mt-6 text-[2.125rem] sm:text-[2.75rem] lg:text-[3rem]"
            >
              Four things we do on every project
            </SplitHeading>

            {/* Progress rail: a hairline that fills as the list goes by. */}
            <div aria-hidden className="mt-10 hidden h-px w-40 bg-ink-900/10 lg:block">
              <motion.span
                style={{ scaleX: scrollYProgress }}
                className="block h-px w-full origin-left bg-clay-500"
              />
            </div>
          </div>
        </div>

        <ol className="flex flex-col lg:col-span-7">
          {principles.map((p, i) => (
            <Reveal as="li" key={p.n} delay={i * 70} className="group border-b hairline py-10 first:border-t first:pt-0 lg:py-12">
              <Rule className="mb-6 w-16" />
              <span className="label-xs text-clay-600">{p.n}</span>
              <h3 className="display mt-3 text-[1.75rem] sm:text-[2.125rem]">{p.title}</h3>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-500">{p.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- CTA */

export function ContactCta() {
  return (
    <section className="shell-grid pb-24 lg:pb-32">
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
          <SplitHeading
            whenInView
            className="display mx-auto mt-6 max-w-3xl text-[2.25rem] text-shell-50 sm:text-[3rem] lg:text-[3.5rem]"
          >
            Tell us about the site, and what you want to do with it.
          </SplitHeading>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-shell-200/70">
            Every project starts with a conversation and a walk around the plot. No fee,
            no obligation, and we will tell you honestly if we are the wrong studio for it.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Magnetic>
              <Button to="/contact" size="lg" variant="invert">
                Get in touch
                <Icon name="arrow" className="h-4 w-4 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-1" />
              </Button>
            </Magnetic>
            <Magnetic strength={0.25}>
              <Button href={`mailto:${site.email}`} size="lg" variant="outlineLight">
                <Icon name="mail" className="h-4 w-4" />
                {site.email}
              </Button>
            </Magnetic>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
