import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { nav, site } from '../config'
import { useHeroState } from '../lib/hero'
import { rise } from '../lib/motion'
import { Button } from './ui'
import { Icon } from './Icon'

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { hasHero } = useHeroState()
  const mobileNavRef = useRef(null)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScrolled(y > 24)
      setProgress(max > 0 ? Math.min(1, y / max) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  // Stagger the mobile links in each time the panel opens.
  useEffect(() => {
    if (!open) return
    return rise(Array.from(mobileNavRef.current?.children ?? []), {
      delay: 40,
      gap: 50,
      distance: 18,
      blur: 3,
      duration: 520,
    })
  }, [open])

  // Light-on-dark while sitting over an un-scrolled hero.
  const onDark = hasHero && !scrolled && !open

  const linkClass = ({ isActive }) =>
    `relative py-1 text-sm tracking-[-0.01em] transition-colors duration-300 ${
      onDark
        ? isActive ? 'text-shell-50' : 'text-shell-100/70 hover:text-shell-50'
        : isActive ? 'text-ink-900' : 'text-ink-500 hover:text-ink-900'
    } after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:transition-transform after:duration-500 after:ease-out-expo ${
      onDark ? 'after:bg-shell-50' : 'after:bg-ink-900'
    } ${isActive ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'}`

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-60 focus:rounded-full focus:bg-ink-900 focus:px-5 focus:py-2.5 focus:text-sm focus:text-shell-50"
      >
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[padding,background-color,border-color] duration-500 ease-out-expo ${
          scrolled || open
            ? 'border-b hairline frost py-3'
            : 'border-b border-transparent py-6'
        }`}
      >
        <div className="shell-grid flex items-center justify-between gap-6">
          <Link to="/" className="group flex items-center gap-3" aria-label={`${site.name} — home`}>
            <span
              aria-hidden
              className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
                onDark ? 'bg-clay-400' : 'bg-clay-500'
              }`}
            />
            <span
              className={`display text-[1.375rem] transition-colors duration-500 sm:text-[1.5rem] ${
                onDark ? 'text-shell-50' : 'text-ink-900'
              }`}
            >
              {site.name}
            </span>
            <span
              className={`hidden label-xs transition-colors duration-500 sm:inline ${
                onDark ? 'text-shell-100/55' : 'text-ink-500/80'
              }`}
            >
              {site.tagline}
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-9 md:flex">
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Button
              to="/contact"
              size="sm"
              variant={onDark ? 'invert' : 'primary'}
              className="hidden md:inline-flex"
            >
              Start a project
            </Button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className={`-mr-2 rounded-full p-2 transition-colors duration-300 md:hidden ${
                onDark ? 'text-shell-50 hover:bg-shell-50/10' : 'text-ink-900 hover:bg-ink-900/6'
              }`}
            >
              <Icon name={open ? 'close' : 'menu'} className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Reading progress — only once the page has actually been scrolled. */}
        <div
          aria-hidden
          className={`absolute inset-x-0 bottom-0 h-px origin-left bg-clay-500 transition-opacity duration-500 ${
            scrolled && !open ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transform: `scaleX(${progress})` }}
        />
      </header>

      <div
        id="mobile-nav"
        hidden={!open}
        className="fixed inset-0 z-40 flex flex-col bg-shell-100 pt-28 md:hidden"
      >
        <nav ref={mobileNavRef} aria-label="Mobile" className="shell-grid flex flex-col">
          {[...nav, { label: 'Contact', to: '/contact' }].map((item, i) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `group flex items-baseline justify-between border-b hairline py-6 transition-colors duration-300 ${
                  isActive ? 'text-ink-900' : 'text-ink-500'
                }`
              }
            >
              <span className="display text-[2rem]">{item.label}</span>
              <span className="label-xs text-ink-500/60">{String(i + 1).padStart(2, '0')}</span>
            </NavLink>
          ))}
        </nav>

        <div className="shell-grid mt-auto pb-12 pt-10">
          <p className="label-xs text-ink-500/70">Studio</p>
          <div className="mt-3 space-y-1.5 text-[0.9375rem]">
            <a href={`mailto:${site.email}`} className="link-rule block w-fit text-ink-900">{site.email}</a>
            <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`} className="link-rule block w-fit text-ink-900">
              {site.phone}
            </a>
          </div>
        </div>
      </div>
    </>
  )
}
