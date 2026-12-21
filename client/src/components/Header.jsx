import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { nav, site } from '../config'
import { useHeroState } from '../lib/hero'
import { Button } from './ui'
import { Icon } from './Icon'

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { hasHero } = useHeroState()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  // Light-on-dark while sitting over an un-scrolled hero.
  const onDark = hasHero && !scrolled && !open

  const linkClass = ({ isActive }) =>
    `relative py-1 text-sm transition-colors duration-200 ${
      onDark
        ? isActive ? 'text-clay-400' : 'text-shell-100/85 hover:text-shell-50'
        : isActive ? 'text-clay-600' : 'text-ink-700 hover:text-clay-600'
    } after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:transition-transform after:duration-300 after:ease-soft ${
      onDark ? 'after:bg-clay-400' : 'after:bg-clay-500'
    } ${isActive ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'}`

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-ink-900 focus:px-5 focus:py-2.5 focus:text-sm focus:text-shell-50"
      >
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-soft ${
          scrolled || open
            ? 'border-b hairline bg-shell-100/85 py-3 backdrop-blur-xl'
            : 'border-b border-transparent py-6'
        }`}
      >
        <div className="shell-grid flex items-center justify-between gap-6">
          <Link to="/" className="group flex items-baseline gap-2.5" aria-label={`${site.name} — home`}>
            <span
              className={`font-display text-xl font-normal tracking-tight transition-colors duration-300 sm:text-[1.35rem] ${
                onDark ? 'text-shell-50' : 'text-ink-900'
              }`}
            >
              {site.name}
            </span>
            <span
              className={`hidden text-[0.7rem] uppercase tracking-[0.2em] transition-colors duration-300 sm:inline ${
                onDark ? 'text-shell-100/65 group-hover:text-clay-400' : 'text-ink-500 group-hover:text-clay-600'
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
            <Button to="/contact" size="sm" className="hidden md:inline-flex">
              Start a project
            </Button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className={`rounded-full p-2 transition-colors md:hidden ${
                onDark ? 'text-shell-50 hover:bg-shell-50/10' : 'text-ink-900 hover:bg-ink-900/5'
              }`}
            >
              <Icon name={open ? 'close' : 'menu'} className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-nav" hidden={!open} className="fixed inset-0 z-40 bg-shell-100 pt-24 md:hidden">
        <nav aria-label="Mobile" className="shell-grid flex flex-col gap-1">
          {[...nav, { label: 'Contact', to: '/contact' }].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `border-b hairline py-5 font-display text-2xl font-light transition-colors ${
                  isActive ? 'text-clay-600' : 'text-ink-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="shell-grid mt-10 space-y-1 text-sm text-ink-500">
          <a href={`mailto:${site.email}`} className="block hover:text-clay-600">{site.email}</a>
          <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`} className="block hover:text-clay-600">
            {site.phone}
          </a>
        </div>
      </div>
    </>
  )
}
