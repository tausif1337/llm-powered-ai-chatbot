import { memo } from 'react'

import LoadingIndicator from './LoadingIndicator'
import Markdown from './Markdown'

function Message({ message }) {
  const isUser = message.role === 'user'

  if (isUser) {
    return (
      <div className="flex justify-end px-4 py-2">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-brand-ink">
          {/* User text is rendered as plain text, never as Markdown. */}
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
      </div>
    )
  }

  const empty = !message.content
  return (
    <div className="px-4 py-2">
      <div className="flex gap-3">
        <div
          aria-hidden="true"
          className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-3 text-xs font-semibold text-ink-2"
        >
          AI
        </div>
        <div className="min-w-0 flex-1">
          {empty && message.streaming ? (
            <LoadingIndicator />
          ) : (
            <>
              <Markdown>{message.content}</Markdown>
              {message.streaming && (
                <span
                  aria-hidden="true"
                  className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-ink align-text-bottom"
                />
              )}
            </>
          )}
          {message.stopped && <p className="mt-1 text-xs text-ink-2">Stopped.</p>}
        </div>
      </div>
    </div>
  )
}

export default memo(Message)
