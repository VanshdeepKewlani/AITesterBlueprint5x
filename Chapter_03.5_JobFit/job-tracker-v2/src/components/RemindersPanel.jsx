import { formatDate } from '../utils/dates.js'

function Row({ job, due, onOpen, onComplete, label }) {
  return (
    <li className="flex items-center gap-2 rounded-xl border border-plum-900/8 bg-white/70 px-2.5 py-1.5 dark:border-white/8 dark:bg-white/[0.04]">
      <div className="min-w-0 flex-1">
        <button type="button" onClick={() => onOpen(job.id)} className="block w-full truncate text-left text-[11.5px] font-medium hover:underline">
          {job.nextAction || `${job.company} — ${job.role}`}
        </button>
        <p className="truncate text-[10px] text-plum-900/45 dark:text-cream-100/35">{job.company} · {label || formatDate(due)}</p>
      </div>
      <button
        type="button"
        onClick={() => onComplete(job)}
        className="shrink-0 rounded-lg border border-plum-900/15 px-1.5 py-0.5 text-[10px] font-semibold hover:bg-plum-900/5 dark:border-white/12 dark:hover:bg-white/10"
      >
        Done
      </button>
    </li>
  )
}

export default function RemindersPanel({ buckets, onOpen, onComplete, onAcceptSuggestion, onDismissSuggestion }) {
  const { overdue, dueToday, upcoming, suggestions } = buckets
  const total = overdue.length + dueToday.length

  if (!overdue.length && !dueToday.length && !upcoming.length && !suggestions.length) return null

  return (
    <section className="rounded-2xl border border-plum-900/8 bg-cream-50 p-3 dark:border-white/8 dark:bg-white/[0.02]">
      <div className="flex items-center gap-2 px-1 pb-2">
        <h2 className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-plum-900/50 dark:text-cream-100/45">
          Next actions
        </h2>
        {overdue.length ? <span className="chip bg-coral-500/15 text-[9px] text-coral-600">{overdue.length} overdue</span> : null}
        {dueToday.length ? <span className="chip bg-amber-brand-400/20 text-[9px] text-amber-brand-500">{dueToday.length} due today</span> : null}
        {!total ? <span className="text-[10px] text-plum-900/35 dark:text-cream-100/30">nothing due</span> : null}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <h3 className="mb-1 text-[9px] font-bold uppercase tracking-[0.14em] text-coral-600">Overdue</h3>
          {overdue.length ? (
            <ul className="space-y-1.5">
              {overdue.map(({ job, due }) => (
                <Row key={job.id} job={job} due={due} onOpen={onOpen} onComplete={onComplete} label={`due ${formatDate(due)}`} />
              ))}
            </ul>
          ) : <p className="text-[10px] text-plum-900/30 dark:text-cream-100/25">None</p>}
        </div>

        <div>
          <h3 className="mb-1 text-[9px] font-bold uppercase tracking-[0.14em] text-amber-brand-500">Due today</h3>
          {dueToday.length ? (
            <ul className="space-y-1.5">
              {dueToday.map(({ job, due }) => (
                <Row key={job.id} job={job} due={due} onOpen={onOpen} onComplete={onComplete} label="today" />
              ))}
            </ul>
          ) : <p className="text-[10px] text-plum-900/30 dark:text-cream-100/25">None</p>}
        </div>

        <div>
          <h3 className="mb-1 text-[9px] font-bold uppercase tracking-[0.14em] text-plum-900/45 dark:text-cream-100/40">Upcoming</h3>
          {upcoming.length ? (
            <ul className="space-y-1.5">
              {upcoming.slice(0, 3).map(({ job, due }) => (
                <Row key={job.id} job={job} due={due} onOpen={onOpen} onComplete={onComplete} />
              ))}
            </ul>
          ) : <p className="text-[10px] text-plum-900/30 dark:text-cream-100/25">None</p>}
        </div>

        {suggestions.length ? (
          <div className="md:col-span-3">
            <h3 className="mb-1 text-[9px] font-bold uppercase tracking-[0.14em] text-lilac-500">
              Suggested (you confirm each one)
            </h3>
            <ul className="flex flex-wrap gap-1.5">
              {suggestions.slice(0, 6).map(({ job, text, due, reason }) => (
                <li key={job.id} className="flex items-center gap-1.5 rounded-lg border border-lilac-500/25 bg-lilac-300/15 px-2 py-1 text-[10px] dark:bg-lilac-500/10">
                  <span title={reason}>
                    <strong>{job.company}</strong>: {text}
                  </span>
                  <button type="button" className="rounded bg-lilac-500 px-1.5 py-0.5 font-semibold text-white" onClick={() => onAcceptSuggestion(job, text, due)}>
                    Add
                  </button>
                  <button type="button" className="text-lilac-500 underline" onClick={() => onDismissSuggestion(job)}>
                    No
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  )
}
