import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useFetch } from '../lib/useFetch'
import { formatDate } from '../lib/format'
import { PageHeader } from '../components/PageHeader'
import { EmptyState, ErrorState, Figure, Reveal, Spinner } from '../components/ui'
import { Icon } from '../components/Icon'

export default function Journal() {
  const { data, error, loading, reload } = useFetch(() => api.journal(), [])

  return (
    <>
      <PageHeader
        eyebrow="Journal"
        title="Notes from the studio"
        lead="Occasional writing on materials, cost, construction and the things we got wrong. Published when we have something worth saying rather than on a schedule."
      />

      <section className="shell-grid pb-32">
        {loading && <Spinner label="Loading the journal" />}
        {error && <ErrorState error={error} onRetry={reload} />}

        {data?.length === 0 && (
          <EmptyState title="Nothing published yet">
            The first entries are being written. Check back soon.
          </EmptyState>
        )}

        {data?.length > 0 && (
          <div className="flex flex-col">
            {data.map((post, i) => (
              <Reveal key={post.id} delay={40}>
                <article className="border-t hairline">
                  <Link
                    to={`/journal/${post.slug}`}
                    className="group grid gap-8 py-10 lg:grid-cols-12 lg:gap-12 lg:py-12"
                  >
                    <div className="lg:col-span-4">
                      <Figure
                        src={post.coverImageUrl}
                        alt={post.title}
                        ratio="aspect-[16/10]"
                        priority={i === 0}
                        className="rounded-3xl"
                        imgClassName="transition-transform duration-[900ms] ease-soft group-hover:scale-[1.05]"
                      />
                    </div>

                    <div className="flex flex-col justify-center lg:col-span-8">
                      <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.14em] text-ink-500">
                        {post.tag && (
                          <span className="rounded-full bg-clay-500/10 px-3 py-1 text-clay-600">{post.tag}</span>
                        )}
                        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                      </div>

                      <h2 className="mt-4 text-2xl leading-snug font-light transition-colors duration-300 group-hover:text-clay-600 sm:text-3xl">
                        {post.title}
                      </h2>
                      <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-500">{post.excerpt}</p>

                      <span className="mt-6 inline-flex items-center gap-2 text-sm text-ink-700">
                        {post.author}
                        <Icon name="arrow" className="h-4 w-4 text-clay-600 transition-transform duration-300 ease-soft group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
