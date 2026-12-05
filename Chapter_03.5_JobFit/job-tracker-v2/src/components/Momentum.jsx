export default function Momentum({ momentum }) {
  const max = Math.max(...momentum.days.map((d) => d.added), 1)
  return (
    <section className="card-surface p-3">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-[13px] font-semibold">This week</h2>
        <span className="text-[10px] text-plum-900/40 dark:text-cream-100/35">
          {momentum.totalAdded} added · {momentum.totalCompleted} moved
        </span>
      </div>
      <div className="mt-2.5 flex items-end gap-1" style={{ height: 56 }}>
        {momentum.days.map((d) => (
          <div key={d.label} className="flex flex-1 flex-col items-center justify-end gap-1">
            <div
              className={`w-full rounded-t ${d.added ? 'bg-mint-500/70' : 'bg-plum-900/10 dark:bg-white/10'}`}
              style={{ height: `${Math.max(3, (d.added / max) * 40)}px` }}
              title={`${d.added} added, ${d.completed} moved`}
            />
            <span className="text-[8.5px] text-plum-900/35 dark:text-cream-100/30">{d.label[0]}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
