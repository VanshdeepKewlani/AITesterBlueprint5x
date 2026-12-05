import { useDroppable } from '@dnd-kit/core'
import JobCard from './JobCard.jsx'

const STAGE_DOT = {
  Wishlist: 'bg-plum-900/30 dark:bg-cream-100/30',
  Applied: 'bg-lilac-500',
  Screening: 'bg-mint-500',
  Interview: 'bg-coral-500',
  Offer: 'bg-amber-brand-500',
  Closed: 'bg-plum-900/45 dark:bg-cream-100/35'
}

export default function Column({
  stage,
  jobs,
  sort,
  onSortChange,
  onOpen,
  onDelete,
  onAdd,
  collapsed,
  onToggleCollapse,
  selected = [],
  onToggleSelect
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage, data: { stage } })

  return (
    <section
      className={`flex h-full w-72 shrink-0 flex-col rounded-2xl border border-plum-900/8 bg-cream-100/70 pb-1 dark:border-white/8 dark:bg-white/[0.03] ${
        isOver ? 'ring-2 ring-mint-400' : ''
      }`}
      aria-label={`${stage} column`}
    >
      <header className="flex items-center gap-2 px-3 py-2.5">
        <span className={`h-2 w-2 shrink-0 rounded-full ${STAGE_DOT[stage]}`} />
        <h2 className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-plum-900/55 dark:text-cream-100/50">
          {stage}
        </h2>
        <span className="rounded-full bg-plum-900/8 px-1.5 text-[10px] font-bold text-plum-900/55 dark:bg-white/10 dark:text-cream-100/60">
          {jobs.length}
        </span>
        <div className="ml-auto flex items-center gap-1">
          {stage === 'Closed' ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-lg p-1 text-plum-900/40 hover:bg-plum-900/8 dark:text-cream-100/40 dark:hover:bg-white/10"
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Expand Closed column' : 'Collapse Closed column'}
            >
              <svg
                width="12" height="12" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
                className={collapsed ? '' : 'rotate-180'}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => onAdd(stage)}
            className="rounded-lg p-1 text-plum-900/40 hover:bg-plum-900/8 dark:text-cream-100/40 dark:hover:bg-white/10"
            aria-label={`Add job to ${stage}`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
      </header>

      {!collapsed ? (
        <div className="flex items-center gap-1.5 px-3 pb-2">
          <label htmlFor={`sort-${stage}`} className="sr-only">
            Sort {stage}
          </label>
          <select
            id={`sort-${stage}`}
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full rounded border-0 bg-transparent px-1 py-0.5 text-[10px] text-slate-500 focus:ring-1 focus:ring-blue-400 dark:text-slate-400"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="priority">Priority</option>
            <option value="fit">Fit score</option>
          </select>
        </div>
      ) : null}

      <div
        ref={setNodeRef}
        className="min-h-[8rem] flex-1 space-y-2 overflow-y-auto px-2 pb-3"
      >
        {jobs.length === 0 ? (
          <p className="px-2 py-6 text-center text-[11px] text-slate-400 dark:text-slate-500">
            Drop jobs here
          </p>
        ) : (
          jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onOpen={onOpen}
              onDelete={onDelete}
              selected={selected.includes(job.id)}
              onToggleSelect={onToggleSelect}
            />
          ))
        )}
      </div>
    </section>
  )
}
