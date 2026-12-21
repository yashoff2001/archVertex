import { ApiError } from './apiError'
import { NETLIFY_FORM_NAME, enquiryPayload } from './enquiryForm'

/**
 * Netlify accepts urlencoded POSTs to any form it discovered in the built HTML.
 * The field names come from enquiryForm.js, the same definition that generates
 * that hidden form, so the two always agree.
 *
 * Submissions appear under Forms in the Netlify dashboard.
 */
export async function submitToNetlify(values) {
  const body = new URLSearchParams({
    'form-name': NETLIFY_FORM_NAME,
    ...enquiryPayload(values),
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
