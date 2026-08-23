import { useAuth } from '../auth/AuthContext'
import ConversationList from './ConversationList'

export default function Sidebar({
  conversations,
  activeId,
  loading,
  open,
  onClose,
  onNew,
  onSelect,
  onRename,
  onDelete,
}) {
  const { user, logout } = useAuth()

  return (
    <>
      {/* Mobile scrim. Hidden from assistive tech; the close button is the real control. */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Conversations"
        className={`fixed inset-y-0 left-0 z-30 flex w-72 flex-col border-r border-line bg-surface-2 transition-transform md:static md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={onNew}
            className="flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium hover:bg-surface-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            New conversation
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg border border-line px-2 py-2 text-sm md:hidden"
          >
            ✕
          </button>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto pb-2">
          <ConversationList
            conversations={conversations}
            activeId={activeId}
            loading={loading}
            onSelect={onSelect}
            onRename={onRename}
            onDelete={onDelete}
          />
        </nav>

        <div className="border-t border-line px-3 py-3">
          <p className="truncate text-xs text-ink-2" title={user?.email}>
            {user?.display_name || user?.email}
          </p>
          <button
            type="button"
            onClick={logout}
            className="mt-1.5 text-xs text-ink-2 underline underline-offset-2 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Sign out
          </button>
        </div>
      </aside>
    </>
  )
}
