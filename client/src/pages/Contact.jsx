import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'
import { budgetBands, projectTypes, site } from '../config'
import {
  HONEYPOT_FIELD,
  emptyEnquiry,
  enquiryFields,
  validateEnquiry,
} from '../lib/enquiryForm'
import { PageHeader } from '../components/PageHeader'
import { Button, Reveal } from '../components/ui'
import { Icon } from '../components/Icon'

/** Select options live in config.js so they can be edited without touching code. */
const optionSets = { projectTypes, budgetBands }

/** Field descriptors, keyed by name, so the layout below can pick them out. */
const f = Object.fromEntries(enquiryFields.map((field) => [field.name, field]))

export default function Contact() {
  const [values, setValues] = useState(emptyEnquiry)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [serverError, setServerError] = useState(null)

  // Bumped on a failed submit. Focus has to wait for React to commit the new
  // errors, otherwise there is no [aria-invalid] element in the DOM to find.
  const [focusTick, setFocusTick] = useState(0)
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    document.querySelector('[aria-invalid="true"]')?.focus()
  }, [focusTick])

  const update = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }))
  }

  /** Common props for a field, so each call site only names the field. */
  const bind = (name) => ({
    field: f[name],
    value: values[name],
    onChange: update(name),
    error: errors[name],
  })

  async function onSubmit(e) {
    e.preventDefault()
    const found = validateEnquiry(values)
    setErrors(found)
    if (Object.keys(found).length) {
      setFocusTick((n) => n + 1)
      return
    }

    setStatus('sending')
    setServerError(null)
    try {
      await api.submitInquiry(values)
      setStatus('sent')
      setValues(emptyEnquiry())
    } catch (err) {
      setStatus('error')
      setServerError(err.message)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's talk about the site."
        lead="Tell us roughly what you have in mind. We reply to every enquiry within two working days, and the first conversation is always free."
      />

      <section className="shell-grid pb-32">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
          {/* ------------------------------------------------- Details */}
          <Reveal className="lg:col-span-4">
            <div className="flex flex-col gap-8">
              <ContactLine icon="mail" label="Email" value={site.email} href={`mailto:${site.email}`} />
              <ContactLine
                icon="phone"
                label="Telephone"
                value={site.phone}
                href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}
              />
              <ContactLine
                icon="pin"
                label="Studio"
                value={`${site.address.line1}\n${site.address.line2}`}
              />
            </div>

            <div className="mt-10 rounded-3xl border hairline bg-shell-50 p-7 shadow-soft">
              <h2 className="display text-[1.3125rem]">Before you write</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-500">
                It helps enormously if you can include the address or parcel number, any
                planning history you know of, and roughly when you would like to be on site.
                Photographs are welcome — reply to our first email with them attached.
              </p>
            </div>
          </Reveal>

          {/* ---------------------------------------------------- Form */}
          <Reveal delay={100} className="lg:col-span-8">
            {status === 'sent' ? (
              <div className="rounded-4xl border hairline bg-shell-50 p-10 text-center shadow-soft sm:p-14">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-olive-500 text-shell-50 shadow-lift">
                  <Icon name="check" className="h-7 w-7" strokeWidth={2} />
                </span>
                <h2 className="display mt-7 text-[1.875rem]">Thank you — that's with us.</h2>
                <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-ink-500">
                  One of the partners will read it and come back to you within two working days,
                  usually sooner.
                </p>
                <Button variant="outline" className="mt-8" onClick={() => setStatus('idle')}>
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field {...bind('name')} />
                  <Field {...bind('email')} />
                  <Field {...bind('phone')} />
                  <Select {...bind('projectType')} />
                </div>

                <Select {...bind('budget')} />

                <Field {...bind('message')} />

                {/* Honeypot: hidden from people, filled by naive bots. Netlify
                    discards any submission carrying a value here, and the .NET
                    API does the same. */}
                <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
                  <label htmlFor={HONEYPOT_FIELD}>Do not fill this in</label>
                  <input
                    id={HONEYPOT_FIELD}
                    name={HONEYPOT_FIELD}
                    tabIndex={-1}
                    autoComplete="off"
                    value={values[HONEYPOT_FIELD]}
                    onChange={update(HONEYPOT_FIELD)}
                  />
                </div>

                {status === 'error' && (
                  <p role="alert" className="rounded-2xl border border-clay-500/30 bg-clay-500/8 px-5 py-4 text-sm text-clay-600">
                    {serverError ?? 'We could not send that. Please try again in a moment.'}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <Button type="submit" size="lg" disabled={status === 'sending'}>
                    {status === 'sending' ? 'Sending…' : 'Send enquiry'}
                    {status !== 'sending' && <Icon name="arrow" className="h-4 w-4" />}
                  </Button>
                  <p className="text-xs text-ink-500">
                    We will only use these details to reply. Nothing is shared with anyone.
                  </p>
                </div>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------------------ Form parts */

const fieldClass =
  'w-full rounded-xl border bg-shell-50 px-4 py-3.5 text-base text-ink-900 shadow-soft ' +
  'transition-[border-color,box-shadow,background-color] duration-300 ease-out-expo ' +
  'placeholder:text-ink-500/50 hover:border-ink-900/25 ' +
  'focus:border-ink-900 focus:shadow-lift focus:outline-none'

/**
 * Both controls take a descriptor from enquiryForm.js, so the input's `name`
 * is the submitted key rather than something derived from the label.
 */
function FieldLabel({ field, error }) {
  return (
    <label htmlFor={field.name} className="text-sm font-medium text-ink-900">
      {field.label}
      {field.required && <span className="ml-1 text-clay-600">*</span>}
      {field.hint && !error && <span className="ml-2 font-normal text-ink-500">{field.hint}</span>}
    </label>
  )
}

function FieldError({ field, error }) {
  if (!error) return null
  return (
    <p id={`${field.name}-error`} className="text-sm text-clay-600">
      {error}
    </p>
  )
}

function Field({ field, value, onChange, error }) {
  const Tag = field.control === 'textarea' ? 'textarea' : 'input'
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel field={field} error={error} />
      <Tag
        id={field.name}
        name={field.name}
        type={field.control === 'textarea' ? undefined : field.type}
        rows={field.rows}
        placeholder={field.placeholder}
        autoComplete={field.autoComplete}
        required={Boolean(field.required)}
        value={value}
        onChange={onChange}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${field.name}-error` : undefined}
        className={`${fieldClass} ${error ? 'border-clay-500' : 'border-ink-900/15'}`}
      />
      <FieldError field={field} error={error} />
    </div>
  )
}

function Select({ field, value, onChange, error }) {
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel field={field} error={error} />
      <select
        id={field.name}
        name={field.name}
        value={value}
        onChange={onChange}
        aria-invalid={error ? 'true' : undefined}
        className={`${fieldClass} appearance-none border-ink-900/15 bg-size-[1rem] bg-position-[right_1.1rem_center] bg-no-repeat pr-12`}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2376766E' stroke-width='1.5'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")",
        }}
      >
        <option value="">{field.placeholder}</option>
        {(optionSets[field.optionsKey] ?? []).map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <FieldError field={field} error={error} />
    </div>
  )
}

function ContactLine({ icon, label, value, href }) {
  const body = <span className="whitespace-pre-line">{value}</span>
  return (
    <div className="flex gap-4">
      <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border hairline bg-shell-50 text-ink-900">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <div>
        <p className="label-xs text-ink-500">{label}</p>
        <p className="mt-1.5 text-base text-ink-900">
          {href ? (
            <a href={href} className="link-rule">{body}</a>
          ) : (
            body
          )}
        </p>
      </div>
    </div>
  )
}
