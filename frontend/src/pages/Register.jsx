import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { useAuth } from '../auth/AuthContext'
import ErrorBanner from '../components/ErrorBanner'

export default function Register() {
  const { register, isAuthenticated, bootstrapping } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', displayName: '', password: '' })
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (!bootstrapping && isAuthenticated) return <Navigate to="/" replace />

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })
  // Field-level messages from the server (password policy, duplicate email).
  const fieldErrors = error?.fieldErrors ?? {}

  async function onSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await register(form)
      navigate('/', { replace: true })
    } catch (registerError) {
      setError(registerError)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex h-full items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-xl font-semibold">Create an account</h1>

        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          {!Object.keys(fieldErrors).length && (
            <ErrorBanner error={error} onDismiss={() => setError(null)} />
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={form.email}
              required
              autoComplete="email"
              aria-invalid={Boolean(fieldErrors.email)}
              onChange={update('email')}
              className="mt-1 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            />
            {fieldErrors.email && <p className="mt-1 text-xs text-danger">{fieldErrors.email}</p>}
          </div>

          <div>
            <label htmlFor="displayName" className="block text-sm font-medium">
              Display name <span className="text-ink-2">(optional)</span>
            </label>
            <input
              id="displayName"
              type="text"
              value={form.displayName}
              autoComplete="nickname"
              onChange={update('displayName')}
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
              value={form.password}
              required
              autoComplete="new-password"
              aria-invalid={Boolean(fieldErrors.password)}
              onChange={update('password')}
              className="mt-1 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            />
            {fieldErrors.password ? (
              <p className="mt-1 text-xs text-danger">{fieldErrors.password}</p>
            ) : (
              <p className="mt-1 text-xs text-ink-2">At least 10 characters.</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-brand px-3 py-2.5 text-sm font-medium text-brand-ink disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {submitting ? 'Creating…' : 'Create account'}
          </button>
        </form>

        <p className="mt-4 text-sm text-ink-2">
          Already have an account?{' '}
          <Link to="/login" className="text-brand underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
