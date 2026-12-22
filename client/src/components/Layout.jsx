import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'

export function Layout() {
  const { pathname } = useLocation()

  // Restore scroll position to the top on route change.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <div className="grain flex min-h-screen flex-col">
      {/* Remounting on every navigation restarts both animations: a hairline
          sweeps the top of the window while the new route rises into place. */}
      <span key={`sweep-${pathname}`} aria-hidden className="page-sweep" />

      <Header />

      <main key={pathname} id="main" className="page-enter flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
