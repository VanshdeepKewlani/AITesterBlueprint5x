import { useState } from 'react'
import { greeting } from '../utils/overview.js'

const VIEWS = [
  { id: 'overview', label: 'Today' },
  { id: 'board', label: 'Workbench' },
  { id: 'applications', label: 'All jobs' },
  { id: 'dashboard', label: 'Insights' }
]

export default function AppStrip({
  view,
  onViewChange,
  savedAt,
  theme,
  onToggleTheme,
  notifications,
  onOpenNotifications,
  name,
  onRename,
  onAdd,
  onExport,
  onImport,
  onOpenTrash,
  archivedCount,
  onOpenTools,
  toolsOpen,
  onOpenResumes,
  onOpenWeekly
}) {
  const unread = notifications.filter((n) => !n.read).length
  const [editing, setEditing] = useState(false)

  return (
    <header className="relative z-20 flex items-center gap-3 border-b border-plum-900/8 bg-cream-50/90 px-4 py-2.5 backdrop-blur dark:border-white/8 dark:bg-plum-950/90">
      <div className="flex items-center gap-2">
        <div className="grid h-7 w-7 place-items-center rounded-lg bg-coral-500 font-display text-[12px] font-semibold italic text-white">
          Jb
        </div>
        <div className="leading-none">
          <p className="font-display text-[13px] font-semibold">JobPilot</p>
          <p className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-mint-500">local-first</p>
        </div>
      </div>

      <nav className="ml-2 flex items-center gap-0.5 rounded-xl border border-plum-900/8 bg-white/50 p-0.5 dark:border-white/8 dark:bg-white/[0.03]" aria-label="Views">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => onViewChange(v.id)}
            aria-current={view === v.id ? 'page' : undefined}
            className={`rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
              view === v.id
                ? 'bg-plum-900 text-cream-50 dark:bg-cream-100 dark:text-plum-900'
                : 'text-plum-900/55 hover:bg-plum-900/6 dark:text-cream-100/50 dark:hover:bg-white/8'
            }`}
          >
            {v.label}
          </button>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        {savedAt ? (
          <span className="chip gap-1 bg-mint-500/12 text-mint-500" role="status" aria-live="polite">
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
              <path d="m5 13 4 4L19 7" />
            </svg>
            Saved
          </span>
        ) : null}

        <div className="hidden items-baseline gap-1 text-[11px] text-plum-900/45 sm:flex dark:text-cream-100/40">
          <span>{greeting()},</span>
          {editing ? (
            <input
              autoFocus
              aria-label="Your name"
              defaultValue={name}
              onBlur={(e) => {
                const v = e.target.value.trim()
                onRename(v || name)
                setEditing(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur()
                if (e.key === 'Escape') setEditing(false)
              }}
              className="w-24 rounded border border-plum-900/15 bg-white px-1 py-0.5 text-[11px] dark:border-white/15 dark:bg-plum-900"
            />
          ) : (
            <button type="button" onClick={() => setEditing(true)} className="serif-accent text-[12px] text-lilac-500" title="Click to set your name">
              {name}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenNotifications}
          className="relative rounded-lg border border-plum-900/10 bg-white/60 p-1.5 text-plum-900/60 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-cream-100/60 dark:hover:bg-white/10"
          aria-label={`Notifications (${unread} unread)`}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
            <path d="M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.7 21a2 2 0 0 1-3.4 0" />
          </svg>
          {unread ? (
            <span className="absolute -right-1 -top-1 grid h-3.5 w-3.5 place-items-center rounded-full bg-coral-500 text-[8px] font-bold text-white">
              {unread}
            </span>
          ) : null}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="rounded-lg border border-plum-900/10 bg-white/60 p-1.5 text-plum-900/60 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-cream-100/60 dark:hover:bg-white/10"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={onOpenTools}
            aria-expanded={toolsOpen}
            className="rounded-lg border border-plum-900/10 bg-white/60 px-2 py-1.5 text-[11px] font-semibold text-plum-900/65 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-cream-100/60 dark:hover:bg-white/10"
          >
            Tools
            {archivedCount ? <span className="ml-1 rounded-full bg-plum-900/10 px-1 text-[9px] dark:bg-white/15">{archivedCount}</span> : null}
          </button>

          {toolsOpen ? (
            <div className="absolute right-0 top-full z-30 mt-1 w-44 overflow-hidden rounded-xl border border-plum-900/10 bg-white shadow-xl dark:border-white/10 dark:bg-plum-900">
              {[
                { label: 'Resume manager', action: onOpenResumes },
                { label: 'Archive & trash', action: onOpenTrash },
                { label: 'Weekly review', action: onOpenWeekly },
                { label: 'Export backup', action: onExport },
                { label: 'Import backup', action: onImport }
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    onOpenTools()
                    item.action()
                  }}
                  className="block w-full px-3 py-2 text-left text-[11.5px] text-plum-900/70 hover:bg-cream-100 dark:text-cream-100/70 dark:hover:bg-white/8"
                >
                  {item.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <button type="button" onClick={onAdd} className="btn-primary px-3 py-1.5 text-[11.5px]">
          + New
        </button>
      </div>
    </header>
  )
}
