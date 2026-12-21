import { Button } from '../components/ui'
import { nav } from '../config'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="shell-grid flex min-h-[70svh] flex-col items-center justify-center py-32 text-center">
      <p className="font-display text-7xl font-light text-clay-500 sm:text-8xl">404</p>
      <h1 className="mt-6 text-3xl font-light sm:text-4xl">We can't find that page</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-ink-500">
        The link may be out of date, or the page may have moved. Here is the way back.
      </p>
      <Button to="/" className="mt-9">Return home</Button>

      <nav aria-label="Suggestions" className="mt-12 flex flex-wrap justify-center gap-x-7 gap-y-2 text-sm">
        {nav.map((item) => (
          <Link key={item.to} to={item.to} className="text-ink-500 transition-colors hover:text-clay-600">
            {item.label}
          </Link>
        ))}
      </nav>
    </section>
  )
}
