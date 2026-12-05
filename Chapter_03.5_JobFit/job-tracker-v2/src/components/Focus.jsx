import { daysBetween, formatDate } from '../utils/dates.js'
import { greeting } from '../utils/overview.js'
import { STAGES } from '../db/index.js'
import Momentum from './Momentum.jsx'

function initialsOf(company) {
  return (company || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

const TONE = [
  'bg-coral-500/15 text-coral-600',
  'bg-mint-500/15 text-mint-500',
  'bg-lilac-500/15 text-lilac-500',
  'bg-amber-brand-400/20 text-amber-brand-500'
]

const RAIL = {
  Wishlist: 'bg-plum-900/25',
  Applied: 'bg-lilac-500',
  Screening: 'bg-mint-500',
  Interview: 'bg-coral-500',
  Offer: 'bg-amber-brand-500',
  Closed: 'bg-plum-900/40'
}

const QUIET_DAYS = 14

export default function Focus({
  jobs,
  stats,
  momentum,
  suggestions,
  onAdd,
  onViewChange,
  onOpenJob,
  onCompleteReminder,
  lastCompleted,
  onUndoComplete,
  onSuggestion,
  name
}) {
  const openFromToday = (job) => {
    onOpenJob(job.id)
    onViewChange('board')
  }

  const active = jobs.filter((j) => !j.archived && j.status !== 'Closed')
  const now = new Date()

  const overdue = active
    .filter((j) => j.nextActionDue && new Date(j.nextActionDue) < now)
    .sort((a, b) => a.nextActionDue.localeCompare(b.nextActionDue))
  const upcoming = active
    .filter((j) => j.nextActionDue && new Date(j.nextActionDue) >= now)
    .sort((a, b) => a.nextActionDue.localeCompare(b.nextActionDue))
  const undated = active.filter((j) => Boolean(j.nextAction) && !j.nextActionDue)
  const needsAction = active
    .filter((j) => !j.nextAction && j.status !== 'Wishlist' && (daysBetween(j.stageEnteredAt || j.dateSaved) ?? 0) >= QUIET_DAYS)
    .sort((a, b) => (daysBetween(b.stageEnteredAt || b.dateSaved) ?? 0) - (daysBetween(a.stageEnteredAt || a.dateSaved) ?? 0))

  const queue = [...overdue, ...upcoming, ...undated].slice(0, 6)
  const quiet = [...needsAction].slice(0, 4)
  const datedTotal = overdue.length + upcoming.length + undated.length

  return (
    <div className="mx-auto max-w-[1180px] px-1 py-1">
      <div className="flex flex-wrap items-end justify-between gap-3 pb-3">
        <div>
          <p className="eyebrow">{greeting()} — your short list</p>
          <h1 className="mt-0.5 font-display text-[clamp(1.5rem,2.4vw,2rem)] font-semibold leading-tight tracking-[-0.02em]">
            What actually needs you, {name}.
          </h1>
        </div>
        <button type="button" className="btn-primary px-3 py-1.5 text-[11.5px]" onClick={onAdd}>
          + Capture a job
        </button>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
        <section className="card-surface p-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-[14px] font-semibold">Queue</h2>
            <span className="text-[10px] text-plum-900/40 dark:text-cream-100/35">
              {overdue.length ? `${overdue.length} overdue` : 'nothing overdue'}
              {datedTotal > queue.length ? ` · ${queue.length} of ${datedTotal}` : ''}
            </span>
          </div>

          {queue.length ? (
            <ul className="mt-3 divide-y divide-plum-900/6 dark:divide-white/6">
              {queue.map((job) => {
                const lateDays = job.nextActionDue ? daysBetween(job.nextActionDue) : null
                const isOverdue = job.nextActionDue && new Date(job.nextActionDue) < now
                return (
                  <li key={job.id} className="flex items-center gap-2.5 py-2">
                    <input
                      type="checkbox"
                      className="h-3.5 w-3.5 shrink-0 accent-[var(--color-mint-500)]"
                      onChange={() => onCompleteReminder(job)}
                      aria-label={`Complete ${job.nextAction || job.company}`}
                    />
                    <span className={`h-6 w-[3px] shrink-0 rounded-full ${RAIL[job.status]}`} />
                    <button type="button" onClick={() => openFromToday(job)} className="min-w-0 flex-1 text-left">
                      <span className="block truncate text-[12px] font-medium">
                        {job.nextAction || `${job.company} — ${job.role}`}
                      </span>
                      <span className={`block text-[10px] ${isOverdue ? 'text-coral-500' : 'text-plum-900/40 dark:text-cream-100/35'}`}>
                        {job.company} ·{' '}
                        {job.nextActionDue ? (
                          <>
                            {formatDate(job.nextActionDue)}
                            {isOverdue && lateDays ? ` · ${lateDays}d late` : ''}
                          </>
                        ) : (
                          'no date'
                        )}
                      </span>
                    </button>
                    <span className="chip bg-plum-900/6 text-[9px] text-plum-900/50 dark:bg-white/8 dark:text-cream-100/45">
                      {job.status}
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-plum-900/12 py-9 text-center text-[11.5px] text-plum-900/35 dark:border-white/10 dark:text-cream-100/30">
              Nothing scheduled. Open a card and set a next action.
            </p>
          )}

          {lastCompleted ? (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-mint-500/25 bg-mint-500/10 px-2.5 py-1.5 text-[10.5px] text-mint-500">
              <span className="min-w-0 flex-1 truncate">Logged: {lastCompleted.entry.text}</span>
              <button type="button" className="shrink-0 font-semibold underline" onClick={onUndoComplete}>
                Undo
              </button>
            </div>
          ) : null}

          {suggestions.length ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {suggestions.slice(0, 3).map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => onSuggestion(s)}
                  title={s.action === 'insights' ? 'Open response-rate insights' : 'Open in the workbench'}
                  className="chip border border-lilac-500/25 bg-lilac-300/12 text-[10px] text-lilac-500 transition-colors hover:border-lilac-500/50 hover:bg-lilac-300/25 dark:bg-lilac-500/10 dark:hover:bg-lilac-500/20"
                >
                  {s.label} →
                </button>
              ))}
            </div>
          ) : null}
        </section>

        <div className="space-y-3">
          <section className="card-surface p-4">
            <h2 className="font-display text-[14px] font-semibold">Gone quiet</h2>
            <p className="text-[10.5px] text-plum-900/40 dark:text-cream-100/35">Applied or further, no movement in a while</p>
            {quiet.length ? (
              <ul className="mt-2 space-y-1">
                {quiet.map((job) => {
                  const d = daysBetween(job.stageEnteredAt || job.dateSaved) ?? 0
                  return (
                    <li key={job.id}>
                      <button
                        type="button"
                        onClick={() => openFromToday(job)}
                        className="flex w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-plum-900/5 dark:hover:bg-white/8"
                      >
                        <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md text-[9px] font-bold ${TONE[job.company.length % TONE.length]}`}>
                          {initialsOf(job.company)}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[11px]">{job.company}</span>
                        <span className={`text-[10px] tabular-nums ${d >= 14 ? 'text-amber-brand-500' : 'text-plum-900/35 dark:text-cream-100/30'}`}>
                          {d}d
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="mt-2 text-[11px] text-plum-900/35 dark:text-cream-100/30">Everything is fresh.</p>
            )}
          </section>

          <Momentum momentum={momentum} />

          <section className="card-surface grid grid-cols-2 gap-2 p-3">
            {[
              { label: 'Live', value: stats.activeCount },
              { label: 'Applied', value: stats.appliedCount },
              { label: 'Follow-ups', value: stats.followUps },
              { label: 'Reply rate', value: stats.responseRate == null ? '—' : `${stats.responseRate}%` }
            ].map((s) => (
              <div key={s.label} className="rounded-lg bg-cream-100/70 px-2.5 py-1.5 dark:bg-white/[0.04]">
                <p className="font-display text-[16px] font-semibold leading-none">{s.value}</p>
                <p className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-plum-900/40 dark:text-cream-100/35">
                  {s.label}
                </p>
              </div>
            ))}
          </section>
        </div>
      </div>

      <section className="card-surface mt-3 p-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[13px] font-semibold">Pipeline at a glance</h2>
          <button type="button" onClick={() => onViewChange('board')} className="text-[10.5px] font-semibold text-mint-500 hover:underline">
            Open workbench →
          </button>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {STAGES.map((stage) => {
            const n = active.filter((j) => j.status === stage).length
            return (
              <button
                key={stage}
                type="button"
                onClick={() => onViewChange('board')}
                className="rounded-lg bg-cream-100/70 px-2 py-1.5 text-left transition-colors hover:bg-cream-200/70 dark:bg-white/[0.04] dark:hover:bg-white/[0.07]"
              >
                <div className="flex items-center gap-1">
                  <span className={`h-1.5 w-1.5 rounded-full ${RAIL[stage]}`} />
                  <span className="truncate text-[9px] font-bold uppercase tracking-[0.1em] text-plum-900/45 dark:text-cream-100/40">
                    {stage}
                  </span>
                </div>
                <p className="mt-0.5 font-display text-[15px] font-semibold leading-none">{n}</p>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
