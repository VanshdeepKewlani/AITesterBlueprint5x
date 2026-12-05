import { STAGES } from '../db/index.js'
import FilterBar from './FilterBar.jsx'
import { formatDate, daysBetween } from '../utils/dates.js'

const SOURCE_TONE = {
  LinkedIn: 'bg-[#0a66c2]/12 text-[#0a66c2]',
  Referral: 'bg-mint-500/15 text-mint-500',
  'Company site': 'bg-plum-900/10 text-plum-900/70',
  Recruiter: 'bg-coral-500/15 text-coral-600',
  'Job board': 'bg-amber-brand-400/20 text-amber-brand-500',
  Other: 'bg-plum-900/10 text-plum-900/60'
}

const STAGE_TONE = {
  Wishlist: 'bg-plum-900/10 text-plum-900/70',
  Applied: 'bg-lilac-500/15 text-lilac-500',
  Screening: 'bg-mint-500/15 text-mint-500',
  Interview: 'bg-coral-500/15 text-coral-600',
  Offer: 'bg-amber-brand-400/20 text-amber-brand-500',
  Closed: 'bg-plum-900/10 text-plum-900/60'
}

export default function Applications({
  jobs,
  query,
  onQueryChange,
  filters,
  onFiltersChange,
  knownLocations,
  knownResumes,
  onOpen,
  onDelete,
  onAdd,
  onMoveStatus,
  totalCount,
  onViewChange
}) {
  const max = Math.max(
    ...STAGES.map((s) => jobs.filter((j) => j.status === s).length),
    1
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Everything you applied to</p>
          <h1 className="mt-1 font-display text-[clamp(1.6rem,2.6vw,2.3rem)] font-semibold leading-tight tracking-[-0.02em]">
            Applications
          </h1>
          <p className="text-[11.5px] text-plum-900/45 dark:text-cream-100/40">
            {totalCount} total · {jobs.length} shown
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-ghost px-3 py-2 text-[12px]" onClick={() => onViewChange('board')}>
            Pipeline view
          </button>
          <button type="button" className="btn-primary px-3 py-2 text-[12px]" onClick={onAdd}>
            + Add job
          </button>
        </div>
      </div>

      <section className="card-surface p-4">
        <FilterBar
          filters={filters}
          onFiltersChange={onFiltersChange}
          query={query}
          onQueryChange={onQueryChange}
          knownLocations={knownLocations}
          knownResumes={knownResumes}
        />

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[52rem] border-collapse text-[12px]">
            <thead>
              <tr className="border-b border-plum-900/10 text-left dark:border-white/10">
                <th className="pb-2 pr-2 text-[9.5px] font-bold uppercase tracking-[0.16em] text-plum-900/45 dark:text-cream-100/40">Role</th>
                <th className="pb-2 pr-2 text-[9.5px] font-bold uppercase tracking-[0.16em] text-plum-900/45 dark:text-cream-100/40">Company</th>
                <th className="pb-2 pr-2 text-[9.5px] font-bold uppercase tracking-[0.16em] text-plum-900/45 dark:text-cream-100/40">Stage</th>
                <th className="pb-2 pr-2 text-[9.5px] font-bold uppercase tracking-[0.16em] text-plum-900/45 dark:text-cream-100/40">Source</th>
                <th className="pb-2 pr-2 text-[9.5px] font-bold uppercase tracking-[0.16em] text-plum-900/45 dark:text-cream-100/40">Salary</th>
                <th className="pb-2 pr-2 text-[9.5px] font-bold uppercase tracking-[0.16em] text-plum-900/45 dark:text-cream-100/40">Applied</th>
                <th className="pb-2 text-right text-[9.5px] font-bold uppercase tracking-[0.16em] text-plum-900/45 dark:text-cream-100/40">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => {
                const quiet = daysBetween(job.stageEnteredAt || job.dateSaved) ?? 0
                return (
                  <tr key={job.id} className="border-b border-plum-900/6 last:border-0 hover:bg-cream-100/60 dark:border-white/6 dark:hover:bg-white/[0.03]">
                    <td className="py-2.5 pr-2">
                      <button type="button" onClick={() => onOpen(job.id)} className="text-left font-medium text-plum-900 hover:underline dark:text-cream-100">
                        {job.role}
                      </button>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        {job.url ? (
                          <a
                            href={job.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-mint-500 hover:underline"
                          >
                            View posting ↗
                          </a>
                        ) : null}
                        {quiet >= 14 && job.status !== 'Closed' && job.status !== 'Wishlist' ? (
                          <span className="chip bg-amber-brand-400/18 text-[9px] text-amber-brand-500">{quiet}d quiet</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="py-2.5 pr-2 text-plum-900/75 dark:text-cream-100/65">{job.company}</td>
                    <td className="py-2.5 pr-2">
                      <label className="sr-only" htmlFor={`stage-${job.id}`}>Stage for {job.company}</label>
                      <select
                        id={`stage-${job.id}`}
                        className={`rounded-lg border-0 px-2 py-1 text-[11px] font-semibold ${STAGE_TONE[job.status] || ''}`}
                        value={job.status}
                        onChange={(e) => onMoveStatus(job, e.target.value)}
                      >
                        {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="py-2.5 pr-2">
                      <span className={`chip ${SOURCE_TONE[job.source] || ''}`}>{job.source}</span>
                    </td>
                    <td className="py-2.5 pr-2 tabular-nums text-plum-900/70 dark:text-cream-100/60">
                      {job.salary ? `${job.currency}${job.salary}` : '—'}
                    </td>
                    <td className="py-2.5 pr-2 tabular-nums text-plum-900/60 dark:text-cream-100/50">
                      {job.dateApplied ? formatDate(job.dateApplied) : '—'}
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onOpen(job.id)}
                          className="rounded-lg p-1.5 text-plum-900/40 hover:bg-plum-900/5 hover:text-plum-900 dark:text-cream-100/40 dark:hover:bg-white/10"
                          aria-label={`Edit ${job.company}`}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(job)}
                          className="rounded-lg p-1.5 text-plum-900/35 hover:bg-coral-500/10 hover:text-coral-600 dark:text-cream-100/35 dark:hover:bg-coral-500/15"
                          aria-label={`Delete ${job.company}`}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                            <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {!jobs.length ? (
            <div className="py-12 text-center">
              <p className="font-display text-[15px] font-semibold">No applications match</p>
              <p className="mt-1 text-[11.5px] text-plum-900/45 dark:text-cream-100/40">
                Clear the filters, or add the first role you are chasing.
              </p>
              <button type="button" className="btn-primary mt-3 px-3 py-1.5 text-[12px]" onClick={onAdd}>
                + Add job
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <section className="card-surface p-4">
        <h2 className="font-display text-[13.5px] font-semibold">Stage spread</h2>
        <ul className="mt-3 space-y-2">
          {STAGES.map((stage) => {
            const n = jobs.filter((j) => j.status === stage).length
            return (
              <li key={stage} className="flex items-center gap-3">
                <span className="w-20 shrink-0 text-[11px] text-plum-900/60 dark:text-cream-100/50">{stage}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-plum-900/8 dark:bg-white/8">
                  <div
                    className={`h-full rounded-full ${
                      stage === 'Interview' ? 'bg-coral-500' : stage === 'Offer' ? 'bg-amber-brand-500' : stage === 'Screening' ? 'bg-mint-500' : 'bg-lilac-500'
                    }`}
                    style={{ width: `${(n / max) * 100}%` }}
                  />
                </div>
                <span className="w-6 text-right text-[11px] font-semibold tabular-nums text-plum-900/50 dark:text-cream-100/40">{n}</span>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
