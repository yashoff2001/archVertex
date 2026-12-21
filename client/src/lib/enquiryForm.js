/**
 * The single definition of the enquiry form.
 *
 * Three things have to agree on the same field names, and used to be written
 * out by hand three times:
 *
 *   1. the visible React form in pages/Contact.jsx
 *   2. the hidden form Netlify scans at build time, now generated into
 *      index.html by the netlifyFormPlugin in vite.config.js
 *   3. the submission payload in lib/netlifyForms.js
 *
 * All three now read this file, so adding or renaming a field is a one-line
 * change and the three cannot drift apart.
 *
 * This module is imported by vite.config.js at build time, so it must stay
 * free of imports and of anything that only exists in a browser.
 */

export const NETLIFY_FORM_NAME = 'enquiry'

/** Netlify discards any submission that arrives with this field filled in. */
export const HONEYPOT_FIELD = 'bot-field'

export const enquiryFields = [
  {
    name: 'name',
    label: 'Your name',
    control: 'input',
    type: 'text',
    autoComplete: 'name',
    required: 'Please tell us your name.',
  },
  {
    name: 'email',
    label: 'Email address',
    control: 'input',
    type: 'email',
    autoComplete: 'email',
    required: 'We need an email address to reply to.',
    pattern: {
      test: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'That does not look like a valid email address.',
    },
  },
  {
    name: 'phone',
    label: 'Telephone',
    control: 'input',
    type: 'tel',
    autoComplete: 'tel',
    hint: 'Optional',
  },
  {
    name: 'projectType',
    label: 'Project type',
    control: 'select',
    optionsKey: 'projectTypes',
    placeholder: 'Select one',
  },
  {
    name: 'budget',
    label: 'Indicative budget',
    control: 'select',
    optionsKey: 'budgetBands',
    placeholder: 'Select a range',
    hint: 'A rough band is fine — it helps us advise sensibly.',
  },
  {
    name: 'message',
    label: 'About the project',
    control: 'textarea',
    rows: 7,
    placeholder:
      'The site, what you want to do with it, and anything you already know about constraints or timing.',
    required: 'A sentence or two about the project, please.',
    minLength: { value: 10, message: 'A sentence or two about the project, please.' },
  },
]

/** Blank form state: every field plus the honeypot. */
export function emptyEnquiry() {
  const blank = Object.fromEntries(enquiryFields.map((f) => [f.name, '']))
  return { ...blank, [HONEYPOT_FIELD]: '' }
}

/** Validation driven by the rules declared above, so messages live in one place. */
export function validateEnquiry(values) {
  const errors = {}

  for (const field of enquiryFields) {
    const value = (values[field.name] ?? '').trim()

    if (field.required && !value) {
      errors[field.name] = field.required
      continue
    }
    if (!value) continue

    if (field.minLength && value.length < field.minLength.value) {
      errors[field.name] = field.minLength.message
      continue
    }
    if (field.pattern && !field.pattern.test.test(value)) {
      errors[field.name] = field.pattern.message
    }
  }

  return errors
}

/** The exact key/value pairs sent on submit, honeypot included. */
export function enquiryPayload(values) {
  const payload = Object.fromEntries(
    enquiryFields.map((f) => [f.name, (values[f.name] ?? '').trim()]),
  )
  payload[HONEYPOT_FIELD] = values[HONEYPOT_FIELD] ?? ''
  return payload
}

/**
 * The hidden form Netlify needs in the built HTML. Generated at build time by
 * vite.config.js rather than hand-written into index.html.
 */
export function hiddenFormHtml() {
  const inputs = enquiryFields
    .map((f) =>
      f.control === 'textarea'
        ? `      <textarea name="${f.name}"></textarea>`
        : `      <input type="${f.control === 'select' ? 'text' : f.type}" name="${f.name}" />`,
    )
    .join('\n')

  return `    <!-- Generated from src/lib/enquiryForm.js — do not edit by hand.
         Netlify discovers forms by scanning built HTML, which it cannot do for
         a form React renders at runtime. -->
    <form name="${NETLIFY_FORM_NAME}" netlify netlify-honeypot="${HONEYPOT_FIELD}" hidden>
${inputs}
      <input type="text" name="${HONEYPOT_FIELD}" />
    </form>`
}
