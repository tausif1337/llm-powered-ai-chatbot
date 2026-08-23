export default function LoadingIndicator({ label = 'Thinking' }) {
  return (
    <div className="flex items-center gap-2 py-1 text-ink-2" role="status" aria-live="polite">
      <span className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-2"
            style={{ animationDelay: `${index * 0.15}s` }}
          />
        ))}
      </span>
      <span className="text-sm">{label}</span>
    </div>
  )
}
