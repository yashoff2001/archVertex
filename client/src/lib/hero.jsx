import { createContext, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Lets a page tell the header that it opens with a full-bleed dark hero,
 * so the header can render light-on-dark until the user scrolls past it.
 */
const HeroContext = createContext({ hasHero: false, setHasHero: () => {} })

export function HeroProvider({ children }) {
  const [hasHero, setHasHero] = useState(false)
  const value = useMemo(() => ({ hasHero, setHasHero }), [hasHero])
  return <HeroContext.Provider value={value}>{children}</HeroContext.Provider>
}

export function useHeroState() {
  return useContext(HeroContext)
}

/** Render inside any page whose first section is a dark full-bleed hero. */
export function HeroMarker() {
  const { setHasHero } = useHeroState()
  useEffect(() => {
    setHasHero(true)
    return () => setHasHero(false)
  }, [setHasHero])
  return null
}
