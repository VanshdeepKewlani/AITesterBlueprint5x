import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { daysBetween } from '../utils/dates.js'
import { hasRemote } from '../db/index.js'

const PRIORITY_DOT = {
  High: 'bg-coral-500',
  Medium: 'bg-amber-brand-500',
  Low: 'bg-plum-900/25 dark:bg-cream-100/25'
}

const OUTCOME_STYLE = {
  Rejected: 'bg-coral-500/15 text-coral-600',
  Ghosted: 'bg-plum-900/10 text-plum-900/60 dark:bg-white/10 dark:text-cream-100/60',
  Withdrawn: 'bg-amber-brand-400/20 text-amber-brand-500',
  'Declined Offer': 'bg-lilac-500/15 text-lilac-500',
  Accepted: 'bg-mint-500/15 text-mint-500'
}

const ACCENT = {
  Wishlist: 'border-l-plum-900/25 dark:border-l-cream-100/25',
  Applied: 'border-l-lilac-500',
  Screening: 'border-l-mint-500',
  Interview: 'border-l-coral-500',
  Offer: 'border-l-amber-brand-500',
  Closed: 'border-l-plum-900/35 dark:border-l-cream-100/30'
}

function initials(company) {
  return (company || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

const TONE = ['bg-coral-500/15 text-coral-600', 'bg-mint-500/15 text-mint-500', 'bg-lilac-500/15 text-lilac-500', 'bg-amber-brand-400/20 text-amber-brand-500']

export default function JobCard({ job, onOpen, onDelete, selected, onToggleSelect }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: job.id,
    data: { job }
  })

  const remote = hasRemote(job.locations || [], job.workMode)
  const [firstLocation, ...rest] = job.locations || []
  const daysInStage = daysBetween(job.stageEnteredAt || job.dateSaved)
  const stale = daysInStage != null && daysInStage >= 14 && job.status !== 'Wishlist' && job.status !== 'Closed'

  const style = transform ? { transform: CSS.Translate.toString(transform) } : undefined
  const tone = TONE[(job.company || '').charCodeAt(0) % TONE.length]

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative cursor-grab rounded-xl border border-l-[3px] border-plum-900/8 bg-white p-2.5 text-left transition-shadow hover:shadow-[0_6px_18px_-10px_rgba(27,15,34,0.25)] dark:border-white/8 dark:bg-white/[0.06] ${
        ACCENT[job.status] || 'border-l-plum-900/25'
      } ${isDragging ? 'z-50 opacity-90 shadow-xl' : ''} ${selected ? 'ring-2 ring-mint-400' : ''}`}
      aria-roledescription="Draggable job card"
      {...attributes}
      {...listeners}
    >
      {onToggleSelect ? (
        <input
          type="checkbox"
          checked={Boolean(selected)}
          onChange={(e) => {
            e.stopPropagation()
            onToggleSelect(job.id)
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute left-1 top-1 h-3 w-3 cursor-pointer accent-[var(--color-mint-500)] opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
          style={selected ? { opacity: 1 } : undefined}
          aria-label={`Select ${job.company}`}
        />
      ) : null}

      <button type="button" onClick={() => onOpen(job.id)} className="block w-full text-left">
        <div className="flex items-start gap-2">
          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[10px] font-bold ${tone}`}>
            {initials(job.company)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-semibold leading-tight text-plum-900 dark:text-cream-100">{job.role}</p>
            <p className="truncate text-[10.5px] text-plum-900/50 dark:text-cream-100/45">{job.company}</p>
          </div>
          <span
            className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${PRIORITY_DOT[job.priority] || PRIORITY_DOT.Medium}`}
            title={`${job.priority} priority`}
          />
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1">
          {remote ? (
            <span className="chip bg-mint-500/15 text-[9.5px] text-mint-500">Remote</span>
          ) : firstLocation ? (
            <span className="chip max-w-[8.5rem] truncate bg-plum-900/6 text-[9.5px] text-plum-900/60 dark:bg-white/8 dark:text-cream-100/55" title={(job.locations || []).join(' · ')}>
              {firstLocation}
            </span>
          ) : null}

          {rest.length > 0 ? (
            <span className="chip bg-plum-900/6 text-[9.5px] text-plum-900/55 dark:bg-white/8 dark:text-cream-100/50" title={(job.locations || []).join(' · ')}>
              +{rest.length}
            </span>
          ) : null}

          {job.salary ? (
            <span className="chip max-w-[8rem] truncate bg-amber-brand-400/18 text-[9.5px] font-semibold tabular-nums text-amber-brand-500">
              {job.currency}{job.salary}
            </span>
          ) : null}

          {job.status === 'Closed' && job.outcome ? (
            <span className={`chip text-[9.5px] ${OUTCOME_STYLE[job.outcome] || ''}`}>{job.outcome}</span>
          ) : null}
        </div>

        <div className="mt-2 flex items-center justify-between text-[9.5px] text-plum-900/40 dark:text-cream-100/35">
          <span>
            {daysInStage != null ? `${daysInStage}d in stage` : ''}
            {job.dateApplied && job.status !== 'Wishlist' ? ` · ${daysBetween(job.dateApplied)}d applied` : ''}
          </span>
          <span className="flex items-center gap-1.5">
            {stale ? <span className="chip bg-amber-brand-400/20 px-1 text-[8.5px] text-amber-brand-500">stale</span> : null}
            {job.fitScore ? <span className="text-amber-brand-500">{'★'.repeat(job.fitScore)}</span> : null}
            {job.url ? (
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                onPointerDown={(e) => e.stopPropagation()}
                className="text-plum-900/35 hover:text-mint-500 dark:text-cream-100/35"
                aria-label="Open job posting"
              >
                ↗
              </a>
            ) : null}
          </span>
        </div>
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onDelete(job)
        }}
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute -right-1 top-1/2 hidden -translate-y-1/2 rounded-lg bg-coral-500 p-1 text-white shadow group-hover:block"
        aria-label={`Delete ${job.company}`}
      >
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
        </svg>
      </button>
    </div>
  )
}
