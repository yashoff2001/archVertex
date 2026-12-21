import { ApiError } from './apiError'
import { staticApi } from './staticApi'
import { submitToNetlify } from './netlifyForms'
import { enquiryPayload } from './enquiryForm'

/**
 * The site runs in one of two modes.
 *
 *   static (default) — public content comes from src/data, and the contact form
 *     posts to Netlify Forms. No backend, deploys anywhere. The /admin CMS is
 *     unavailable, since there is nothing to save to.
 *
 *   api — everything talks to the .NET API in ../../server, including the CMS.
 *     Enable with VITE_USE_API=true: `npm run dev:api`.
 */
export const USE_API = import.meta.env.VITE_USE_API === 'true'

const BASE = import.meta.env.VITE_API_BASE ?? '/api'
const TOKEN_KEY = 'terra.admin.token'

export { ApiError }

/* ------------------------------------------------------------------ session */

export function getToken() {
  try {
    const raw = localStorage.getItem(TOKEN_KEY)
    if (!raw) return null
    const { token, expiresAt } = JSON.parse(raw)
    if (new Date(expiresAt) <= new Date()) {
      localStorage.removeItem(TOKEN_KEY)
      return null
    }
    return token
  } catch {
    return null
  }
}

export function setSession(session) {
  localStorage.setItem(TOKEN_KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
}

export function getSession() {
  try {
    const raw = localStorage.getItem(TOKEN_KEY)
    if (!raw) return null
    const s = JSON.parse(raw)
    return new Date(s.expiresAt) > new Date() ? s : null
  } catch {
    return null
  }
}

/* ------------------------------------------------------------------ request */

async function request(path, { method = 'GET', body, auth = false, signal } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  if (auth) {
    const token = getToken()
    if (!token) throw new ApiError('Your session has expired. Please sign in again.', 401)
    headers.Authorization = `Bearer ${token}`
  }

  let res
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError('Could not reach the server. Is the API running?', 0)
  }

  if (res.status === 401 && auth) {
    clearSession()
    throw new ApiError('Your session has expired. Please sign in again.', 401)
  }

  if (res.status === 204) return null

  const text = await res.text()
  const data = text ? safeJson(text) : null

  if (!res.ok) {
    throw new ApiError(
      data?.message ?? data?.title ?? `Request failed (${res.status})`,
      res.status,
      data?.errors,
    )
  }

  return data
}

function safeJson(text) {
  try {
    return JSON.parse(text)
  } catch {
    return { message: text }
  }
}

/** Every admin call fails the same way when there is no backend to call. */
const noBackend = () =>
  Promise.reject(
    new ApiError(
      'The studio CMS needs the .NET API. Run it locally and start the site with `npm run dev:api`.',
      503,
    ),
  )

/* ---------------------------------------------------------------- public api */

const liveApi = {
  projects: (params = {}) => {
    const q = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
    ).toString()
    return request(`/projects${q ? `?${q}` : ''}`)
  },
  project: (slug) => request(`/projects/${encodeURIComponent(slug)}`),
  categories: () => request('/projects/categories'),
  services: () => request('/services'),
  team: () => request('/team'),
  journal: () => request('/journal'),
  journalPost: (slug) => request(`/journal/${encodeURIComponent(slug)}`),
}

export const api = {
  ...(USE_API ? liveApi : staticApi),

  // Both paths send the same field names, built from the shared form definition.
  submitInquiry: (values) =>
    USE_API
      ? request('/inquiries', { method: 'POST', body: enquiryPayload(values) })
      : submitToNetlify(values),

  login: (email, password) =>
    USE_API ? request('/auth/login', { method: 'POST', body: { email, password } }) : noBackend(),

  admin: USE_API
    ? {
        stats: () => request('/admin/stats', { auth: true }),

        projects: () => request('/admin/projects', { auth: true }),
        project: (id) => request(`/admin/projects/${id}`, { auth: true }),
        createProject: (body) => request('/admin/projects', { method: 'POST', body, auth: true }),
        updateProject: (id, body) => request(`/admin/projects/${id}`, { method: 'PUT', body, auth: true }),
        deleteProject: (id) => request(`/admin/projects/${id}`, { method: 'DELETE', auth: true }),

        services: () => request('/admin/services', { auth: true }),
        createService: (body) => request('/admin/services', { method: 'POST', body, auth: true }),
        updateService: (id, body) => request(`/admin/services/${id}`, { method: 'PUT', body, auth: true }),
        deleteService: (id) => request(`/admin/services/${id}`, { method: 'DELETE', auth: true }),

        team: () => request('/admin/team', { auth: true }),
        createMember: (body) => request('/admin/team', { method: 'POST', body, auth: true }),
        updateMember: (id, body) => request(`/admin/team/${id}`, { method: 'PUT', body, auth: true }),
        deleteMember: (id) => request(`/admin/team/${id}`, { method: 'DELETE', auth: true }),

        journal: () => request('/admin/journal', { auth: true }),
        post: (id) => request(`/admin/journal/${id}`, { auth: true }),
        createPost: (body) => request('/admin/journal', { method: 'POST', body, auth: true }),
        updatePost: (id, body) => request(`/admin/journal/${id}`, { method: 'PUT', body, auth: true }),
        deletePost: (id) => request(`/admin/journal/${id}`, { method: 'DELETE', auth: true }),

        inquiries: (handled) =>
          request(`/admin/inquiries${handled === undefined ? '' : `?handled=${handled}`}`, { auth: true }),
        setInquiryHandled: (id, value) =>
          request(`/admin/inquiries/${id}/handled?value=${value}`, { method: 'PATCH', auth: true }),
        deleteInquiry: (id) => request(`/admin/inquiries/${id}`, { method: 'DELETE', auth: true }),
      }
    : new Proxy({}, { get: () => noBackend }),
}
