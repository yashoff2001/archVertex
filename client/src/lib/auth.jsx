import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { api, clearSession, getSession, setSession } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(() => getSession())

  const login = useCallback(async (email, password) => {
    const res = await api.login(email, password)
    const next = {
      token: res.token,
      expiresAt: res.expiresAt,
      displayName: res.displayName,
      email: res.email,
    }
    setSession(next)
    setSessionState(next)
    return next
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setSessionState(null)
  }, [])

  const value = useMemo(
    () => ({ session, isAuthenticated: Boolean(session), login, logout }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
