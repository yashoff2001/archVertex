import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { useFetch } from '../lib/useFetch'
import { formatDate, readingTime } from '../lib/format'
import { Button, ErrorState, Figure, Reveal, Spinner } from '../components/ui'
import { Prose } from '../components/Prose'
import { Icon } from '../components/Icon'

export default function JournalPost() {
  const { slug } = useParams()
  const { data: post, error, loading, reload } = useFetch(() => api.journalPost(slug), [slug])

  if (loading) return <div className="pt-44"><Spinner label="Loading post" /></div>

  if (error) {
    return (
      <div className="shell-grid pb-24 pt-44">
        <ErrorState error={error} onRetry={error.status === 404 ? undefined : reload} />
        <div className="mt-8 text-center">
          <Button to="/journal" variant="outline">Back to the journal</Button>
        </div>
      </div>
    )
  }

  return (
    <article className="shell-grid pb-32 pt-36 sm:pt-44">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/journal"
          className="group inline-flex items-center gap-2 text-sm text-ink-500 transition-colors hover:text-clay-600"
        >
          <Icon name="arrow" className="h-4 w-4 rotate-180 transition-transform duration-300 ease-soft group-hover:-translate-x-1" />
          Journal
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.14em] text-ink-500">
          {post.tag && (
            <span className="rounded-full bg-clay-500/10 px-3 py-1 text-clay-600">{post.tag}</span>
          )}
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          <span aria-hidden className="h-px w-3 bg-ink-900/20" />
          <span>{readingTime(post.body)} min read</span>
        </div>

        <h1 className="mt-5 text-[2.25rem] leading-[1.1] font-light sm:text-5xl">{post.title}</h1>

        {post.excerpt && (
          <p className="mt-6 text-lg leading-relaxed text-ink-500 sm:text-xl">{post.excerpt}</p>
        )}

        {post.author && (
          <p className="mt-7 border-t hairline pt-5 text-sm text-ink-700">
            Written by <span className="font-medium text-ink-900">{post.author}</span>
          </p>
        )}
      </div>

      {post.coverImageUrl && (
        <Reveal className="mt-12">
          <Figure
            src={post.coverImageUrl}
            alt={post.title}
            ratio="aspect-[16/9]"
            priority
            className="rounded-4xl"
          />
        </Reveal>
      )}

      <div className="mx-auto mt-14 max-w-3xl">
        <Prose text={post.body} size="lg" />
      </div>

      <div className="mx-auto mt-16 max-w-3xl border-t hairline pt-10">
        <Button to="/contact" variant="outline" className="group">
          Talk to us about your project
          <Icon name="arrow" className="h-4 w-4 transition-transform duration-300 ease-soft group-hover:translate-x-1" />
        </Button>
      </div>
    </article>
  )
}
