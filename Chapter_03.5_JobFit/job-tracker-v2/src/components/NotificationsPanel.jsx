export default function NotificationsPanel({ open, notifications, onClose, onMarkRead, onOpenJob }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Close notifications" onClick={onClose} className="absolute inset-0 bg-plum-950/35 backdrop-blur-[1px]" />
      <aside role="dialog" aria-modal="true" aria-labelledby="notif-title" className="relative flex h-full w-full max-w-sm flex-col bg-cream-50 shadow-2xl dark:bg-plum-900">
        <header className="flex items-center justify-between border-b border-plum-900/10 px-5 py-3.5 dark:border-white/10">
          <h2 id="notif-title" className="font-display text-[15px] font-semibold">Notifications</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-plum-900/50 hover:bg-plum-900/5 dark:text-cream-100/50 dark:hover:bg-white/10" aria-label="Close">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-3 py-3">
          {notifications.length ? (
            <ul className="space-y-1.5">
              {notifications.map((n) => (
                <li key={n.id} className={`rounded-xl border px-3 py-2.5 ${n.read ? 'border-plum-900/8 bg-white/40 dark:border-white/8 dark:bg-white/[0.02]' : 'border-lilac-500/30 bg-lilac-300/15 dark:border-lilac-500/25 dark:bg-lilac-500/10'}`}>
                  <div className="flex items-start gap-2">
                    <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? 'bg-plum-900/25 dark:bg-cream-100/25' : 'bg-coral-500'}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] font-medium">{n.title}</p>
                      {n.detail ? <p className="text-[10.5px] text-plum-900/50 dark:text-cream-100/45">{n.detail}</p> : null}
                    </div>
                    {!n.read ? (
                      <button type="button" onClick={() => onMarkRead(n.id)} className="text-[10px] font-semibold text-lilac-500 hover:underline">
                        Read
                      </button>
                    ) : null}
                  </div>
                  {n.jobId ? (
                    <button type="button" onClick={() => onOpenJob(n.jobId)} className="mt-1.5 text-[10.5px] font-semibold text-mint-500 hover:underline">
                      Open job →
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-[11.5px] text-plum-900/40 dark:text-cream-100/35">Nothing needs your attention.</p>
          )}
        </div>
      </aside>
    </div>
  )
}
