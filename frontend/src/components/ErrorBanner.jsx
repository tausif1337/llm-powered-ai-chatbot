/** Every failure the user sees goes through here, so the wording stays consistent. */
export default function ErrorBanner({ error, onRetry, onDismiss }) {
  if (!error) return null

  const retryable = [
    'upstream_error',
    'upstream_timeout',
    'upstream_rate_limited',
    'network_error',
    'stream_interrupted',
    'database_error',
    'internal_error',
  ].includes(error.code)

  return (
    <div
      role="alert"
      className="my-2 rounded-lg border border-danger/40 bg-danger-soft px-3 py-2 text-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-danger">{error.message}</p>
          {error.requestId && (
            // Surfacing the id lets a user quote it in a bug report; it is the same id
            // the server logged the failure under.
            <p className="mt-0.5 font-mono text-[11px] text-ink-2">
              Reference: {error.requestId}
            </p>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          {retryable && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded border border-line bg-surface px-2 py-1 text-xs font-medium hover:bg-surface-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Retry
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss error"
              className="rounded px-2 py-1 text-xs text-ink-2 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
