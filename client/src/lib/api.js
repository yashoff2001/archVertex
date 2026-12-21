const BASE = import.meta.env.VITE_API_BASE ?? '/api'
const TOKEN_KEY = 'terra.admin.token'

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

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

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

export const api = {
  // ---- public ----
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
  submitInquiry: (payload) => request('/inquiries', { method: 'POST', body: payload }),

  // ---- auth ----
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),

  // ---- admin ----
  admin: {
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
  },
}
