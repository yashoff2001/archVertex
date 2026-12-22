import { Link } from 'react-router-dom'
import { Figure } from './ui'
import { Icon } from './Icon'

export function ProjectCard({ project, priority = false, ratio = 'aspect-[4/3]' }) {
  return (
    <article className="group">
      <Link to={`/projects/${project.slug}`} className="block focus-visible:outline-none">
        <div className="lift relative overflow-hidden rounded-3xl group-hover:-translate-y-1.5 group-hover:shadow-lift">
          <Figure
            src={project.heroImageUrl}
            alt={project.title}
            ratio={ratio}
            priority={priority}
            imgClassName="transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.05]"
          />

          {/* Scrim + floating affordance, revealed on hover. */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-900/55 via-transparent to-transparent opacity-0 transition-opacity duration-500 ease-out-expo group-hover:opacity-100"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-4 right-4 flex h-11 w-11 translate-y-3 items-center justify-center rounded-full bg-shell-50 text-ink-900 opacity-0 shadow-lift transition-all duration-500 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100"
          >
            <Icon name="arrow" className="h-4 w-4" strokeWidth={1.75} />
          </span>
        </div>

        <div className="mt-5">
          <div className="flex items-center gap-2.5 label-xs text-ink-500">
            <span>{project.category}</span>
            <span aria-hidden className="h-px w-4 bg-ink-900/20" />
            <span>{project.year}</span>
          </div>

          <h3 className="display mt-2.5 text-[1.5rem] transition-colors duration-300 group-hover:text-clay-600 sm:text-[1.625rem]">
            {project.title}
          </h3>
          <p className="mt-1 text-sm text-ink-500">{project.location}</p>

          {project.summary && (
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-500">{project.summary}</p>
          )}
        </div>
      </Link>
    </article>
  )
}
