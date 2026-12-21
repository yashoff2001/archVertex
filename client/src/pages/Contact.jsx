import { useState } from 'react'
import { api } from '../lib/api'
import { budgetBands, projectTypes, site } from '../config'
import { PageHeader } from '../components/PageHeader'
import { Button, Reveal } from '../components/ui'
import { Icon } from '../components/Icon'

const empty = {
  name: '',
  email: '',
  phone: '',
  projectType: '',
  budget: '',
  message: '',
  website: '', // honeypot
}

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Please tell us your name.'
  if (!values.email.trim()) errors.email = 'We need an email address to reply to.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = 'That does not look like a valid email address.'
  if (values.message.trim().length < 10)
    errors.message = 'A sentence or two about the project, please.'
  return errors
}

export default function Contact() {
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [serverError, setServerError] = useState(null)

  const update = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) {
      document.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setStatus('sending')
    setServerError(null)
    try {
      await api.submitInquiry(values)
      setStatus('sent')
      setValues(empty)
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

            <div className="mt-10 rounded-3xl bg-shell-200/70 p-7">
              <h2 className="text-lg font-light">Before you write</h2>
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
              <div className="rounded-4xl border border-olive-500/30 bg-olive-500/8 p-10 text-center sm:p-14">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-olive-500 text-shell-50">
                  <Icon name="check" className="h-7 w-7" strokeWidth={2} />
                </span>
                <h2 className="mt-6 text-2xl font-light">Thank you — that's with us.</h2>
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
                  <Field
                    label="Your name"
                    required
                    value={values.name}
                    onChange={update('name')}
                    error={errors.name}
                    autoComplete="name"
                  />
                  <Field
                    label="Email address"
                    type="email"
                    required
                    value={values.email}
                    onChange={update('email')}
                    error={errors.email}
                    autoComplete="email"
                  />
                  <Field
                    label="Telephone"
                    type="tel"
                    value={values.phone}
                    onChange={update('phone')}
                    autoComplete="tel"
                    hint="Optional"
                  />
                  <Select
                    label="Project type"
                    value={values.projectType}
                    onChange={update('projectType')}
                    options={projectTypes}
                    placeholder="Select one"
                  />
                </div>

                <Select
                  label="Indicative budget"
                  value={values.budget}
                  onChange={update('budget')}
                  options={budgetBands}
                  placeholder="Select a range"
                  hint="A rough band is fine — it helps us advise sensibly."
                />

                <Field
                  as="textarea"
                  label="About the project"
                  required
                  rows={7}
                  value={values.message}
                  onChange={update('message')}
                  error={errors.message}
                  placeholder="The site, what you want to do with it, and anything you already know about constraints or timing."
                />

                {/* Honeypot: hidden from people, filled by naive bots. Netlify rejects
                    any submission that carries a value here, and the .NET API
                    discards it too. */}
                <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
                  <label htmlFor="bot-field">Do not fill this in</label>
                  <input
                    id="bot-field"
                    name="bot-field"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website}
                    onChange={update('website')}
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
  'w-full rounded-2xl border bg-shell-50 px-5 py-3.5 text-base text-ink-900 transition-colors duration-200 ' +
  'placeholder:text-ink-500/55 focus:border-clay-500 focus:outline-none'

function Field({ label, as = 'input', error, hint, required, className = '', ...rest }) {
  const id = label.toLowerCase().replace(/[^a-z]+/g, '-')
  const Tag = as
  return (
    <div className={`flex flex-col gap-2 ${as === 'textarea' ? '' : ''} ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-ink-900">
        {label}
        {required && <span className="ml-1 text-clay-600">*</span>}
        {hint && !error && <span className="ml-2 font-normal text-ink-500">{hint}</span>}
      </label>
      <Tag
        id={id}
        name={id}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${fieldClass} ${error ? 'border-clay-500' : 'border-ink-900/15'}`}
        {...rest}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-clay-600">{error}</p>
      )}
    </div>
  )
}

function Select({ label, options, placeholder, hint, value, onChange }) {
  const id = label.toLowerCase().replace(/[^a-z]+/g, '-')
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-ink-900">
        {label}
        {hint && <span className="ml-2 font-normal text-ink-500">{hint}</span>}
      </label>
      <select
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        className={`${fieldClass} border-ink-900/15 appearance-none bg-[length:1rem] bg-[right_1.25rem_center] bg-no-repeat pr-12`}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%236B635A' stroke-width='1.5'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")",
        }}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  )
}

function ContactLine({ icon, label, value, href }) {
  const body = <span className="whitespace-pre-line">{value}</span>
  return (
    <div className="flex gap-4">
      <span className="mt-0.5 shrink-0 rounded-2xl bg-clay-500/10 p-2.5 text-clay-600">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xs uppercase tracking-[0.14em] text-ink-500">{label}</p>
        <p className="mt-1.5 text-base text-ink-900">
          {href ? (
            <a href={href} className="transition-colors hover:text-clay-600">{body}</a>
          ) : (
            body
          )}
        </p>
      </div>
    </div>
  )
}
