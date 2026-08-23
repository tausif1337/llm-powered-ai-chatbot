import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../auth/AuthContext'
import DemoCredentials from '../components/DemoCredentials'
import ErrorBanner from '../components/ErrorBanner'

export default function Login() {
  const { login, isAuthenticated, bootstrapping } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (!bootstrapping && isAuthenticated) {
    return <Navigate to={location.state?.from?.pathname || '/'} replace />
  }

  async function signIn(credentials) {
    setSubmitting(true)
    setError(null)
    try {
      await login(credentials)
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (loginError) {
      setError(loginError)
    } finally {
      setSubmitting(false)
    }
  }

  function onSubmit(event) {
    event.preventDefault()
    return signIn({ email, password })
  }

  // Fill the fields as well as submitting, so the user can see what was used.
  function useDemo(credentials) {
    setEmail(credentials.email)
    setPassword(credentials.password)
    return signIn(credentials)
  }

  return (
    <div className="flex h-full items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-xl font-semibold">Sign in</h1>
        <p className="mt-1 text-sm text-ink-2">Continue to your conversations.</p>

        <div className="mt-5">
          <DemoCredentials onUse={useDemo} disabled={submitting} />
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
          <ErrorBanner error={error} onDismiss={() => setError(null)} />

          <div>
            <label htmlFor="email" className="block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              required
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              required
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-brand px-3 py-2.5 text-sm font-medium text-brand-ink disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-4 text-sm text-ink-2">
          No account?{' '}
          <Link to="/register" className="text-brand underline underline-offset-2">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
