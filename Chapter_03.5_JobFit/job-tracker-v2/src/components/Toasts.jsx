export default function Toasts({ toasts, onDismiss }) {
  if (!toasts.length) return null

  const tone = {
    info: 'border-slate-700 bg-plum-900 text-slate-100',
    success: 'border-emerald-600 bg-emerald-950 text-emerald-100',
    error: 'border-coral-600 bg-red-950 text-red-100'
  }

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-start gap-2 rounded-lg border px-3 py-2 text-xs shadow-lg ${tone[t.tone] || tone.info}`}
        >
          <span className="flex-1">{t.message}</span>
          <button type="button" onClick={() => onDismiss(t.id)} className="text-current opacity-60 hover:opacity-100" aria-label="Dismiss">
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
