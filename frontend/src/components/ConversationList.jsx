import { useEffect, useRef, useState } from 'react'

function ConversationItem({ conversation, active, onSelect, onRename, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(conversation.title)
  const [confirming, setConfirming] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    if (editing) inputRef.current?.select()
  }, [editing])

  function startEditing() {
    setDraft(conversation.title) // seed from the current title, not a stale draft
    setEditing(true)
  }

  function commit() {
    const title = draft.trim()
    setEditing(false)
    if (title && title !== conversation.title) onRename(conversation.id, title)
    else setDraft(conversation.title)
  }

  if (editing) {
    return (
      <li>
        <input
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') commit()
            if (event.key === 'Escape') {
              setDraft(conversation.title)
              setEditing(false)
            }
          }}
          aria-label="Conversation title"
          className="w-full rounded-lg border border-brand bg-surface px-2.5 py-2 text-sm focus:outline-none"
        />
      </li>
    )
  }

  return (
    <li className="group relative">
      <button
        type="button"
        onClick={() => onSelect(conversation.id)}
        aria-current={active ? 'page' : undefined}
        // The message count is decorative; the title alone is the accessible name.
        aria-label={conversation.title}
        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
          active ? 'bg-surface-3 text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
        }`}
      >
        <span className="min-w-0 flex-1 truncate">{conversation.title}</span>
        {typeof conversation.message_count === 'number' && conversation.message_count > 0 && (
          <span aria-hidden="true" className="shrink-0 text-[11px] text-ink-2">
            {conversation.message_count}
          </span>
        )}
      </button>

      <div className="absolute top-1/2 right-1 flex -translate-y-1/2 gap-0.5 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
        <button
          type="button"
          onClick={startEditing}
          aria-label={`Rename ${conversation.title}`}
          title="Rename"
          className="rounded bg-surface-3 px-1.5 py-0.5 text-[11px] text-ink-2 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          Rename
        </button>
        <button
          type="button"
          onClick={() => (confirming ? onDelete(conversation.id) : setConfirming(true))}
          onBlur={() => setConfirming(false)}
          aria-label={confirming ? `Confirm delete ${conversation.title}` : `Delete ${conversation.title}`}
          title="Delete"
          className={`rounded px-1.5 py-0.5 text-[11px] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
            confirming ? 'bg-danger text-white' : 'bg-surface-3 text-ink-2 hover:text-danger'
          }`}
        >
          {confirming ? 'Sure?' : 'Delete'}
        </button>
      </div>
    </li>
  )
}

export default function ConversationList({
  conversations,
  activeId,
  loading,
  onSelect,
  onRename,
  onDelete,
}) {
  if (loading) {
    return (
      <ul className="space-y-1 px-2" aria-busy="true">
        {[0, 1, 2, 3].map((index) => (
          <li key={index} className="h-9 animate-pulse rounded-lg bg-surface-2" />
        ))}
      </ul>
    )
  }

  if (!conversations.length) {
    return (
      <p className="px-4 py-6 text-center text-sm text-ink-2">
        No conversations yet. Start one below.
      </p>
    )
  }

  return (
    <ul className="space-y-0.5 px-2">
      {conversations.map((conversation) => (
        <ConversationItem
          key={conversation.id}
          conversation={conversation}
          active={conversation.id === activeId}
          onSelect={onSelect}
          onRename={onRename}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}
