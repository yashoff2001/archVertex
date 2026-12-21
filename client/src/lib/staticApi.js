import { journal, projects, services, team } from '../data'
import { ApiError } from './apiError'

/** Mimics network latency just enough that loading states aren't a flash. */
const settle = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 80))

const published = (items) => items.filter((i) => i.published !== false)

const bySortOrder = (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)

/** Project cards only need the summary fields, matching the API list shape. */
function toListItem(p) {
  const { images: _i, client: _c, area: _a, description: _d, ...rest } = p
  return rest
}

export const staticApi = {
  projects: ({ category, featured } = {}) => {
    let list = published(projects).sort(
      (a, b) => a.sortOrder - b.sortOrder || b.year - a.year,
    )
    if (category && category.toLowerCase() !== 'all') {
      list = list.filter((p) => p.category === category)
    }
    if (featured === true || featured === 'true') {
      list = list.filter((p) => p.featured)
    }
    return settle(list.map(toListItem))
  },

  categories: () =>
    settle([...new Set(published(projects).map((p) => p.category).filter(Boolean))].sort()),

  project: (slug) => {
    const found = published(projects).find((p) => p.slug === slug)
    return found
      ? settle({ ...found, images: [...found.images].sort(bySortOrder) })
      : Promise.reject(new ApiError(`No published project with slug '${slug}'.`, 404))
  },

  services: () => settle(published(services).sort(bySortOrder)),

  team: () => settle(published(team).sort(bySortOrder)),

  journal: () =>
    settle(
      published(journal)
        .slice()
        .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
        .map(({ body: _b, ...rest }) => rest), // list view omits the post body
    ),

  journalPost: (slug) => {
    const found = published(journal).find((p) => p.slug === slug)
    return found
      ? settle(found)
      : Promise.reject(new ApiError(`No published post with slug '${slug}'.`, 404))
  },
}
