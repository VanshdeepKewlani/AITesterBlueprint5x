import { formatDate, daysBetween } from '../utils/dates.js'

export default function TrashView({ open, archived, onClose, onRestore, onDeleteForever }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <button type="button" aria-label="Close trash" onClick={onClose} className="absolute inset-0 bg-plum-950/45" />
      <div role="dialog" aria-modal="true" aria-labelledby="trash-title" className="card-surface relative flex max-h-[80vh] w-full max-w-lg flex-col p-5">
        <h2 id="trash-title" className="text-base font-semibold">Archive & trash</h2>
        <p className="mt-0.5 text-[11px] text-plum-900/50 dark:text-cream-100/35">
          Closed applications are archived instead of deleted. Restore them any time, or delete permanently.
        </p>

        <div className="mt-3 flex-1 overflow-y-auto">
          {archived.length ? (
            <ul className="space-y-1.5">
              {archived.map((job) => (
                <li key={job.id} className="flex items-center gap-2 rounded-lg border border-plum-900/10 px-2.5 py-2 dark:border-white/10">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">
                      {job.company} <span className="font-normal text-plum-900/50">· {job.role}</span>
                    </p>
                    <p className="text-[10px] text-plum-900/50">
                      {job.outcome || 'Closed'}
                      {job.archivedAt ? ` · archived ${formatDate(job.archivedAt)}` : ''}
                      {job.archivedAt ? ` (${daysBetween(job.archivedAt)}d)` : ''}
                    </p>
                  </div>
                  <button type="button" className="shrink-0 rounded border border-plum-900/15 px-1.5 py-0.5 text-[10px] hover:bg-slate-100 dark:border-white/15 dark:hover:bg-slate-700" onClick={() => onRestore(job)}>
                    Restore
                  </button>
                  <button type="button" className="shrink-0 text-[10px] text-coral-600 hover:underline" onClick={() => onDeleteForever(job)}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-[11px] text-plum-900/35">Nothing archived.</p>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <button type="button" className="btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
