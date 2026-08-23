import { useCallback, useLayoutEffect, useRef, useState } from 'react'

import ErrorBanner from './ErrorBanner'
import Message from './Message'

const STICK_THRESHOLD_PX = 80

function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <h2 className="text-lg font-semibold">Ask anything</h2>
      <p className="mt-1 max-w-sm text-sm text-ink-2">
        Answers stream as they are generated. Code arrives syntax highlighted and ready to copy.
      </p>
    </div>
  )
}

export default function ChatWindow({ messages, error, onRetry, onDismissError }) {
  const scrollRef = useRef(null)
  const [stick, setStick] = useState(true)

  const atBottom = useCallback(() => {
    const element = scrollRef.current
    if (!element) return true
    return element.scrollHeight - element.scrollTop - element.clientHeight < STICK_THRESHOLD_PX
  }, [])

  // Reading back through the transcript must not be yanked away by new tokens,
  // so auto-scroll only continues while the user is already at the bottom.
  const onScroll = useCallback(() => setStick(atBottom()), [atBottom])

  useLayoutEffect(() => {
    if (!stick) return
    const element = scrollRef.current
    if (element) element.scrollTop = element.scrollHeight
  }, [messages, stick])

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="h-full overflow-y-auto overscroll-contain"
        role="log"
        aria-live="polite"
        aria-label="Conversation"
      >
        {messages.length === 0 && !error ? (
          <EmptyState />
        ) : (
          <div className="mx-auto max-w-3xl py-4">
            {messages.map((message) => (
              <Message key={message.id} message={message} />
            ))}
            <div className="px-4">
              <ErrorBanner error={error} onRetry={onRetry} onDismiss={onDismissError} />
            </div>
          </div>
        )}
      </div>

      {!stick && messages.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setStick(true)
            const element = scrollRef.current
            if (element) element.scrollTop = element.scrollHeight
          }}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs shadow-sm hover:bg-surface-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          Jump to latest
        </button>
      )}
    </div>
  )
}
