import { Link } from 'react-router-dom'
import { Figure } from './ui'
import { Icon } from './Icon'

export function ProjectCard({ project, priority = false, ratio = 'aspect-[4/3]' }) {
  return (
    <article className="group">
      <Link to={`/projects/${project.slug}`} className="block focus-visible:outline-none">
        <Figure
          src={project.heroImageUrl}
          alt={project.title}
          ratio={ratio}
          priority={priority}
          className="rounded-3xl"
          imgClassName="transition-transform duration-[900ms] ease-soft group-hover:scale-[1.04]"
        />

        <div className="mt-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 text-xs uppercase tracking-[0.14em] text-ink-500">
              <span>{project.category}</span>
              <span aria-hidden className="h-px w-3 bg-ink-900/20" />
              <span>{project.year}</span>
            </div>
            <h3 className="mt-2 text-xl font-light transition-colors duration-300 group-hover:text-clay-600 sm:text-[1.4rem]">
              {project.title}
            </h3>
            <p className="mt-1 text-sm text-ink-500">{project.location}</p>
          </div>

          <span
            aria-hidden
            className="mt-1 shrink-0 rounded-full border hairline p-2 text-ink-500 transition-all duration-300 ease-soft group-hover:border-clay-500 group-hover:bg-clay-500 group-hover:text-shell-50"
          >
            <Icon name="arrow" className="h-4 w-4" />
          </span>
        </div>

        {project.summary && (
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-500">{project.summary}</p>
        )}
      </Link>
    </article>
  )
}
