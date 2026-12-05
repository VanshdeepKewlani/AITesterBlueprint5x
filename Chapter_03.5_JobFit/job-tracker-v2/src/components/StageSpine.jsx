import { STAGES } from '../db/index.js'

const RAIL = {
  Wishlist: 'bg-plum-900/25',
  Applied: 'bg-lilac-500',
  Screening: 'bg-mint-500',
  Interview: 'bg-coral-500',
  Offer: 'bg-amber-brand-500',
  Closed: 'bg-plum-900/40'
}

export default function StageSpine({ jobs, activeStage, onSelect, total }) {
  const counts = STAGES.reduce((acc, s) => {
    acc[s] = jobs.filter((j) => j.status === s).length
    return acc
  }, {})

  const max = Math.max(...Object.values(counts), 1)

  return (
    <nav aria-label="Pipeline stages" className="flex flex-col gap-0.5">
      <button
        type="button"
        onClick={() => onSelect('all')}
        aria-pressed={activeStage === 'all'}
        className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors ${
          activeStage === 'all'
            ? 'bg-plum-900 text-cream-50 dark:bg-cream-100 dark:text-plum-900'
            : 'text-plum-900/55 hover:bg-plum-900/6 dark:text-cream-100/50 dark:hover:bg-white/8'
        }`}
      >
        <span className="text-[9.5px] font-bold uppercase tracking-[0.14em]">All</span>
        <span className="ml-auto text-[10.5px] font-semibold tabular-nums">{total}</span>
      </button>

      {STAGES.map((stage) => {
        const active = activeStage === stage
        return (
          <button
            key={stage}
            type="button"
            onClick={() => onSelect(stage)}
            aria-pressed={active}
            className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-left transition-colors ${
              active
                ? 'bg-plum-900 text-cream-50 dark:bg-cream-100 dark:text-plum-900'
                : 'text-plum-900/55 hover:bg-plum-900/6 dark:text-cream-100/50 dark:hover:bg-white/8'
            }`}
          >
            <span className={`h-3.5 w-[3px] shrink-0 rounded-full ${RAIL[stage]}`} />
            <span className="flex-1 truncate text-[10.5px] font-semibold">{stage}</span>
            <span className={`text-[10px] font-bold tabular-nums ${active ? '' : 'text-plum-900/35 dark:text-cream-100/30'}`}>
              {counts[stage]}
            </span>
          </button>
        )
      })}

      <div className="mt-2 space-y-1 px-1.5">
        {STAGES.map((stage) => (
          <div key={`bar-${stage}`} className="h-1 overflow-hidden rounded-full bg-plum-900/8 dark:bg-white/8">
            <div className={`h-full rounded-full ${RAIL[stage]}`} style={{ width: `${(counts[stage] / max) * 100}%` }} />
          </div>
        ))}
      </div>
    </nav>
  )
}
