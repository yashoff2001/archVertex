import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { site } from '../../config'
import { Button } from '../../components/ui'
import { AdminField } from './AdminKit'
import { Icon } from '../../components/Icon'

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (isAuthenticated) {
    return <Navigate to={location.state?.from ?? '/admin'} replace />
  }

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await login(email, password)
      navigate(location.state?.from ?? '/admin', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-shell-200/60 px-6 py-20">
      <div className="w-full max-w-md">
        <div className="text-center">
          <span className="inline-flex rounded-2xl bg-clay-500/10 p-3 text-clay-600">
            <Icon name="drafting" className="h-6 w-6" />
          </span>
          <h1 className="mt-6 font-display text-2xl font-light">{site.name}</h1>
          <p className="mt-2 text-sm text-ink-500">Studio content management</p>
        </div>

        <form
          onSubmit={onSubmit}
          className="mt-10 flex flex-col gap-5 rounded-4xl border hairline bg-shell-50 p-8"
        >
          <AdminField
            label="Email"
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <AdminField
            label="Password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && (
            <p role="alert" className="rounded-xl border border-clay-500/30 bg-clay-500/8 px-4 py-3 text-sm text-clay-600">
              {error}
            </p>
          )}

          <Button type="submit" disabled={busy} className="mt-1 w-full">
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-ink-500">
          Return to the{' '}
          <a href="/" className="underline underline-offset-4 hover:text-clay-600">public site</a>
        </p>
      </div>
    </div>
  )
}
