import { ApiError } from './apiError'

/**
 * Netlify captures form submissions from any static site it hosts: it scans the
 * deployed HTML at build time for a form marked `data-netlify="true"`, then
 * accepts urlencoded POSTs to it. The detectable form lives in index.html;
 * this posts the same field names so the two line up.
 *
 * Submissions appear under Forms in the Netlify dashboard.
 */
export const NETLIFY_FORM_NAME = 'enquiry'

export async function submitToNetlify(payload) {
  const body = new URLSearchParams({
    'form-name': NETLIFY_FORM_NAME,
    name: payload.name ?? '',
    email: payload.email ?? '',
    phone: payload.phone ?? '',
    projectType: payload.projectType ?? '',
    budget: payload.budget ?? '',
    message: payload.message ?? '',
    // Netlify's own honeypot field, declared on the form in index.html.
    'bot-field': payload.website ?? '',
  })

  let res
  try {
    res = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    })
  } catch {
    throw new ApiError('Could not reach the server. Please check your connection and try again.', 0)
  }

  if (!res.ok) {
    // A 404 here almost always means the site is running somewhere other than
    // Netlify, where no form handler exists to receive the POST.
    throw new ApiError(
      res.status === 404
        ? 'The contact form is only active on the deployed site. Email us directly in the meantime.'
        : `We could not send that (error ${res.status}). Please try again, or email us directly.`,
      res.status,
    )
  }

  return { message: "Thank you — we'll be in touch shortly." }
}
