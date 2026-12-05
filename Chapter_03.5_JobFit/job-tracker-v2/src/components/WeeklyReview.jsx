import { daysBetween } from '../utils/dates.js'

export default function WeeklyReview({ open, data, onClose, onOpenJob }) {
  if (!open) return null
  const { moved = [], stale = [], priorities = [], transitions = 0 } = data || {}

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <button type="button" aria-label="Close weekly review" onClick={onClose} className="absolute inset-0 bg-plum-950/45" />
      <div role="dialog" aria-modal="true" aria-labelledby="weekly-title" className="card-surface relative w-full max-w-lg p-5">
        <h2 id="weekly-title" className="text-base font-semibold">Weekly review</h2>
        <p className="mt-0.5 text-[11px] text-plum-900/50 dark:text-cream-100/35">
          Last 7 days — {transitions} stage change{transitions === 1 ? '' : 's'}, {moved.length} application
          {moved.length === 1 ? '' : 's'} touched.
        </p>

        <div className="mt-3 space-y-3">
          <div>
            <h3 className="text-[10px] font-bold uppercase text-mint-500 dark:text-emerald-400">What moved</h3>
            {moved.length ? (
              <ul className="mt-1 space-y-1">
                {moved.slice(0, 5).map((j) => (
                  <li key={j.id} className="text-[11px]">
                    <button type="button" onClick={() => onOpenJob(j.id)} className="hover:underline">
                      {j.company}
                    </button>
                    <span className="text-plum-900/50"> → {j.status}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-[11px] text-plum-900/35">Nothing moved this week.</p>
            )}
          </div>

          <div>
            <h3 className="text-[10px] font-bold uppercase text-amber-600 dark:text-amber-400">What is stale</h3>
            {stale.length ? (
              <ul className="mt-1 space-y-1">
                {stale.slice(0, 5).map(({ job, days }) => (
                  <li key={job.id} className="text-[11px]">
                    <button type="button" onClick={() => onOpenJob(job.id)} className="hover:underline">
                      {job.company}
                    </button>
                    <span className="text-plum-900/50"> · {days}d without movement</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-[11px] text-plum-900/35">Nothing stale.</p>
            )}
          </div>

          <div>
            <h3 className="text-[10px] font-bold uppercase text-mint-500 dark:text-mint-400">Top 3 priorities</h3>
            {priorities.length ? (
              <ol className="mt-1 space-y-1">
                {priorities.map(({ job, days }, i) => (
                  <li key={job.id} className="text-[11px]">
                    <span className="mr-1 font-semibold">{i + 1}.</span>
                    <button type="button" onClick={() => onOpenJob(job.id)} className="font-medium hover:underline">
                      {job.company}
                    </button>
                    <span className="text-plum-900/50">
                      {' '}
                      — {job.nextAction || `${job.status}, ${days}d in stage`}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-1 text-[11px] text-plum-900/35">No open applications.</p>
            )}
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button type="button" className="btn-primary" onClick={onClose}>Got it</button>
        </div>
      </div>
    </div>
  )
}
