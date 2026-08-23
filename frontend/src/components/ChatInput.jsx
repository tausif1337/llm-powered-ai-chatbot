import { useEffect, useRef, useState } from 'react'

const MAX_CHARS = 32000 // matches ChatRequestSerializer on the server

export default function ChatInput({ onSend, onStop, isBusy, disabled }) {
  const [value, setValue] = useState('')
  const textareaRef = useRef(null)

  // Grow with the content, but stop before the composer eats the transcript.
  useEffect(() => {
    const element = textareaRef.current
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, 200)}px`
  }, [value])

  function submit(event) {
    event?.preventDefault()
    const trimmed = value.trim()
    if (!trimmed || isBusy || disabled) return
    onSend(trimmed)
    setValue('')
  }

  function onKeyDown(event) {
    // Enter sends; Shift+Enter is a newline. IME composition must not submit.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      submit(event)
    }
  }

  const overLimit = value.length > MAX_CHARS

  return (
    <form onSubmit={submit} className="border-t border-line bg-surface px-4 py-3">
      <div className="mx-auto flex max-w-3xl items-end gap-2">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          disabled={disabled}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Send a message…"
          aria-label="Message"
          className="max-h-[200px] min-h-[44px] flex-1 resize-none rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-ink placeholder:text-ink-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-60"
        />

        {isBusy ? (
          <button
            type="button"
            onClick={onStop}
            className="h-11 shrink-0 rounded-xl border border-line bg-surface-2 px-4 text-sm font-medium hover:bg-surface-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim() || disabled || overLimit}
            className="h-11 shrink-0 rounded-xl bg-brand px-4 text-sm font-medium text-brand-ink disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Send
          </button>
        )}
      </div>

      <div className="mx-auto mt-1 flex max-w-3xl justify-between text-[11px] text-ink-2">
        <span>Enter to send · Shift+Enter for a new line</span>
        {value.length > MAX_CHARS * 0.9 && (
          <span className={overLimit ? 'text-danger' : ''}>
            {value.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
          </span>
        )}
      </div>
    </form>
  )
}
