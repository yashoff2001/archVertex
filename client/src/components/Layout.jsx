import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'
import { pageTransition } from '../lib/motion'

export function Layout() {
  const { pathname } = useLocation()
  const mainRef = useRef(null)
  const sweepRef = useRef(null)

  // Restore scroll position to the top on route change.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  // Replay on every navigation: a hairline sweeps the top of the window
  // while the incoming route rises into place. Laid out before paint so
  // the new page never flashes in at full opacity first.
  useLayoutEffect(
    () => pageTransition({ page: mainRef.current, sweep: sweepRef.current }),
    [pathname],
  )

  return (
    <div className="grain flex min-h-screen flex-col">
      <span ref={sweepRef} aria-hidden className="page-sweep" />

      <Header />

      <main ref={mainRef} id="main" className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
