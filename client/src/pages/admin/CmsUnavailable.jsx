import { Link } from 'react-router-dom'
import { site } from '../../config'
import { Button } from '../../components/ui'
import { Icon } from '../../components/Icon'

/**
 * Shown in place of the CMS when the site is built in static mode, where there
 * is no API to authenticate against or save to.
 */
export default function CmsUnavailable() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-shell-200/60 px-6 py-20">
      <div className="w-full max-w-lg text-center">
        <span className="inline-flex rounded-2xl bg-clay-500/10 p-3 text-clay-600">
          <Icon name="layers" className="h-6 w-6" />
        </span>

        <h1 className="mt-6 font-display text-2xl font-light">{site.name} CMS</h1>

        <div className="mt-6 rounded-4xl border hairline bg-shell-50 p-8 text-left">
          <p className="text-base leading-relaxed text-ink-700">
            This build of the site reads its content from static files, so there is no
            backend to sign in to.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-ink-500">
            To edit what the live site shows, change the files in{' '}
            <code className="rounded bg-ink-900/6 px-1.5 py-0.5 font-mono text-xs">client/src/data/</code>{' '}
            and push — the host rebuilds automatically.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-ink-500">
            To use the full CMS, run the .NET API locally and start the site with{' '}
            <code className="rounded bg-ink-900/6 px-1.5 py-0.5 font-mono text-xs">npm run dev:api</code>.
          </p>
        </div>

        <Button to="/" variant="outline" className="mt-8">
          Back to the site
        </Button>

        <p className="mt-6 text-xs text-ink-500">
          Enquiries from the contact form are collected by the host, not here.{' '}
          <Link to="/contact" className="underline underline-offset-4 hover:text-clay-600">
            View the form
          </Link>
        </p>
      </div>
    </div>
  )
}
