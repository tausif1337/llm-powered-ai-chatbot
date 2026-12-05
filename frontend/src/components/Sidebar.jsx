import { useCallback, useEffect, useState } from 'react'

import { useAuth } from '../auth/AuthContext'
import { useTheme } from '../theme/useTheme'
import ConversationList from './ConversationList'
import {
  CloseIcon,
  MonitorIcon,
  MoonIcon,
  PlusIcon,
  SidebarIcon,
  SparkIcon,
  SunIcon,
} from './icons'

const THEME_LABEL = { system: 'System theme', light: 'Light theme', dark: 'Dark theme' }
const THEME_ICON = { system: MonitorIcon, light: SunIcon, dark: MoonIcon }

const COLLAPSED_KEY = 'chatbot.sidebar.collapsed'

function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === '1'
  } catch {
    return false // storage blocked; start expanded
  }
}

/**
 * Desktop-only icon rail, remembered across visits. The mobile drawer ignores
 * it: every collapsed style below is behind the `md:` breakpoint.
 */
function useCollapsed() {
  const [collapsed, setCollapsed] = useState(readCollapsed)

  useEffect(() => {
    try {
      if (collapsed) localStorage.setItem(COLLAPSED_KEY, '1')
      else localStorage.removeItem(COLLAPSED_KEY)
    } catch {
      /* preference simply will not persist */
    }
  }, [collapsed])

  const toggle = useCallback(() => setCollapsed((current) => !current), [])
  return [collapsed, toggle]
}

function ThemeToggle() {
  const { theme, cycle } = useTheme()
  const Icon = THEME_ICON[theme]
  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={THEME_LABEL[theme]}
      title={`${THEME_LABEL[theme]} — click to change`}
      className="flex size-8 items-center justify-center rounded-lg text-ink-faint transition hover:bg-raised hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <Icon />
    </button>
  )
}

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
  const [collapsed, toggleCollapsed] = useCollapsed()
  const name = user?.display_name || user?.email
  const initial = (name || '?').trim().charAt(0).toUpperCase()
  const collapseLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar'
  // Classes that apply only in the collapsed desktop rail.
  const rail = (classes) => (collapsed ? classes : '')

  return (
    <>
      {/* Mobile scrim. Hidden from assistive tech; the close button is the real control. */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/50 backdrop-blur-[2px] md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Conversations"
        className={`fixed inset-y-0 left-0 z-30 flex w-[264px] flex-col overflow-hidden border-r border-line bg-surface transition-[translate,width] duration-200 md:static md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        } ${rail('md:w-14')}`}
      >
        {/* Identity: the product needs a name somewhere. */}
        <div className={`flex items-center gap-2 px-3 pt-3.5 pb-2 ${rail('md:justify-center')}`}>
          <span
            className={`flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-ink ${rail('md:hidden')}`}
          >
            <SparkIcon width={15} height={15} />
          </span>
          <span
            className={`flex-1 text-[13px] font-semibold tracking-tight whitespace-nowrap text-ink ${rail('md:hidden')}`}
          >
            AI Chatbot
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="flex size-8 items-center justify-center rounded-lg text-ink-faint transition hover:bg-raised hover:text-ink md:hidden"
          >
            <CloseIcon />
          </button>
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapseLabel}
            aria-expanded={!collapsed}
            title={collapseLabel}
            className="hidden size-8 shrink-0 items-center justify-center rounded-lg text-ink-faint transition hover:bg-raised hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent md:flex"
          >
            <SidebarIcon />
          </button>
        </div>

        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={onNew}
            title={collapsed ? 'New conversation' : undefined}
            className={`flex w-full items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-[13px] font-medium whitespace-nowrap text-ink transition hover:border-line-strong hover:bg-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${rail('md:justify-center md:px-0')}`}
          >
            <PlusIcon width={15} height={15} className="shrink-0" />
            {/* Stays in the accessibility tree when collapsed, so the icon button keeps its name. */}
            <span className={rail('md:sr-only')}>New conversation</span>
          </button>
        </div>

        <nav className={`min-h-0 flex-1 overflow-y-auto ${rail('md:hidden')}`}>
          <ConversationList
            conversations={conversations}
            activeId={activeId}
            loading={loading}
            onSelect={onSelect}
            onRename={onRename}
            onDelete={onDelete}
          />
        </nav>

        {/* mt-auto pins the footer down when the list above is hidden in the rail. */}
        <div
          className={`mt-auto flex items-center gap-2 border-t border-line px-3 py-2.5 ${rail('md:flex-col')}`}
        >
          <span
            aria-hidden="true"
            title={collapsed ? name : undefined}
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-raised text-[11px] font-semibold text-ink-muted"
          >
            {initial}
          </span>
          <div className={`min-w-0 flex-1 ${rail('md:hidden')}`}>
            <p className="truncate text-[12.5px] text-ink" title={user?.email}>
              {name}
            </p>
            <button
              type="button"
              onClick={logout}
              className="text-[11px] whitespace-nowrap text-ink-faint transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Sign out
            </button>
          </div>
          <ThemeToggle />
        </div>
      </aside>
    </>
  )
}
