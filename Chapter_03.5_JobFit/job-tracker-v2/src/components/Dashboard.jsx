import { useEffect, useMemo, useState } from 'react'
import {
  funnel,
  weeklyApplications,
  responseBy,
  responseByWorkType,
  averageDaysInStage,
  rejectionInsights,
  dropOffStage,
  staleJobs
} from '../utils/analytics.js'
import { getSetting, setSetting } from '../db/index.js'

function Card({ title, subtitle, children, wide }) {
  return (
    <section className={`card-surface p-4 ${wide ? 'md:col-span-2' : ''}`}>
      <h2 className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-plum-900/50 dark:text-cream-100/45">{title}</h2>
      {subtitle ? <p className="mt-0.5 text-[10.5px] text-plum-900/35 dark:text-cream-100/30">{subtitle}</p> : null}
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Bar({ value, max, tone = 'bg-mint-500' }) {
  const pct = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-plum-900/8 dark:bg-white/8">
      <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

function RateTable({ rows, label }) {
  if (!rows.length) return <p className="text-[11px] text-plum-900/35">Not enough data yet.</p>
  return (
    <table className="w-full text-[11px]">
      <thead>
        <tr className="text-left text-[10px] uppercase text-plum-900/35">
          <th className="pb-1 font-semibold">{label}</th>
          <th className="pb-1 text-right font-semibold">Applied</th>
          <th className="pb-1 text-right font-semibold">Responded</th>
          <th className="pb-1 text-right font-semibold">Rate</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name} className="border-t border-slate-100 dark:border-white/10">
            <td className="max-w-[9rem] truncate py-1.5 pr-2">{r.name}</td>
            <td className="py-1.5 text-right tabular-nums">{r.total}</td>
            <td className="py-1.5 text-right tabular-nums">{r.responded}</td>
            <td className="py-1.5 text-right font-semibold tabular-nums">
              <span className={r.rate >= 30 ? 'text-mint-500' : 'text-plum-900/70 dark:text-cream-100/60'}>
                {r.rate}%
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function Dashboard({ jobs, history, onOpen }) {
  const [goal, setGoal] = useState(5)

  useEffect(() => {
    getSetting('weeklyGoal', 5).then((g) => setGoal(Number(g) || 5)).catch(() => {})
  }, [])

  const data = useMemo(() => {
    const funnelRows = funnel(jobs, history)
    const weekly = weeklyApplications(jobs, goal)
    const bySource = responseBy(jobs, (j) => j.source, 'Unknown source')
    const byResume = responseBy(jobs, (j) => j.resume, 'No resume')
    const byLocation = responseBy(jobs, (j) => j.locations, 'No location')
    const byWorkType = responseByWorkType(jobs)
    const stages = averageDaysInStage(jobs)
    const rejections = rejectionInsights(jobs)
    const dropOff = dropOffStage(jobs)
    const stale = staleJobs(jobs)
    return { funnelRows, weekly, bySource, byResume, byLocation, byWorkType, stages, rejections, dropOff, stale }
  }, [jobs, history, goal])

  const maxFunnel = Math.max(...data.funnelRows.map((r) => r.count), 1)
  const maxWeek = Math.max(...data.weekly.weeks.map((w) => w.count), data.weekly.goal, 1)

  function updateGoal(value) {
    const n = Math.max(1, Number(value) || 1)
    setGoal(n)
    setSetting('weeklyGoal', n)
  }

  return (
    <div className="mx-auto max-w-[1240px] space-y-4">
      <div>
        <p className="eyebrow">How the search is really going</p>
        <h1 className="mt-1 font-display text-[clamp(1.6rem,2.6vw,2.3rem)] font-semibold leading-tight tracking-[-0.02em]">
          Insights
        </h1>
        <p className="text-[11.5px] text-plum-900/45 dark:text-cream-100/40">
          Funnel, response rates and where applications stall — computed from your own records.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      <Card title="Funnel" subtitle="Saved → Applied → Screening → Interview → Offer">
        <ul className="space-y-2">
          {data.funnelRows.map((row) => (
            <li key={row.stage}>
              <div className="flex items-baseline justify-between text-[11px]">
                <span className="font-medium">{row.stage}</span>
                <span className="tabular-nums text-plum-900/50">
                  {row.count}
                  {row.stage !== 'Wishlist' ? (
                    <span className="ml-1.5 text-plum-900/35">({row.conversion}%)</span>
                  ) : null}
                </span>
              </div>
              <div className="mt-1">
                <Bar value={row.count} max={maxFunnel} />
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Applications per week" subtitle={`Goal: ${goal} per week`}>
        <div className="flex items-end gap-1.5" style={{ height: 110 }}>
          {data.weekly.weeks.map((w, i) => (
            <div key={w.label} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${w.count} applications, week of ${w.label}`}>
              <span className="text-[9px] tabular-nums text-plum-900/35">{w.count || ''}</span>
              <div
                className={`w-full rounded-t ${w.met ? 'bg-mint-500' : 'bg-mint-500'}`}
                style={{ height: `${Math.max(3, (w.count / maxWeek) * 84)}px` }}
                aria-label={`${w.count} applications`}
              />
              <span className="text-[8px] text-plum-900/35">{i === data.weekly.weeks.length - 1 ? 'now' : w.label}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px]">
          <label className="flex items-center gap-1.5">
            <span className="text-plum-900/50">Weekly goal</span>
            <input
              type="number"
              min="1"
              max="50"
              value={goal}
              onChange={(e) => updateGoal(e.target.value)}
              className="w-12 rounded border border-plum-900/60 px-1 py-0.5 text-[11px] dark:border-white/10 dark:bg-slate-900"
            />
          </label>
          <span className="font-semibold text-plum-900/70 dark:text-cream-100/60">
            {data.weekly.thisWeek.count}/{goal} this week
          </span>
        </div>
        <p className="mt-1 text-[10px] text-plum-900/35">
          {data.weekly.streak > 0 ? `${data.weekly.streak}-week activity streak` : 'No active streak yet'}
        </p>
      </Card>

      <Card title="Response by source" subtitle="Which channels actually reply">
        <RateTable rows={data.bySource} label="Source" />
      </Card>

      <Card title="Response by resume" subtitle="Which resume version works">
        <RateTable rows={data.byResume} label="Resume" />
      </Card>

      <Card title="Response by location" subtitle="Where replies come from">
        <RateTable rows={data.byLocation.slice(0, 8)} label="Location" />
      </Card>

      <Card title="Remote vs on-site">
        <RateTable rows={data.byWorkType} label="Type" />
      </Card>

      <Card title="Average days in stage" subtitle="Where time is going">
        <ul className="space-y-1.5">
          {data.stages.map((s) => (
            <li key={s.stage} className="flex items-center justify-between text-[11px]">
              <span>{s.stage}</span>
              <span className="tabular-nums text-plum-900/50">
                {s.avg == null ? '—' : `${s.avg}d`}
                <span className="ml-1 text-plum-900/35">({s.count})</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Rejections & drop-off" subtitle={data.dropOff ? `Most drop-off at ${data.dropOff.stage}` : undefined}>
        <p className="text-[11px] text-plum-900/50 dark:text-cream-100/35">
          {data.rejections.total} rejection{data.rejections.total === 1 ? '' : 's'} recorded
        </p>
        {data.rejections.stages.length ? (
          <ul className="mt-2 space-y-1">
            {data.rejections.stages.map((r) => (
              <li key={r.stage} className="flex items-center justify-between text-[11px]">
                <span className="truncate">{r.stage}</span>
                <span className="tabular-nums text-plum-900/50">{r.count}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-[10px] text-plum-900/35">Add rejection notes when closing a card to see patterns.</p>
        )}
      </Card>

      <Card title="Lessons learned" wide>
        {data.rejections.lessons.length ? (
          <ul className="space-y-2">
            {data.rejections.lessons.map((l, i) => (
              <li key={`${l.company}-${i}`} className="rounded-lg border border-slate-200 p-2 text-[11px] dark:border-white/10">
                <p className="font-medium">
                  {l.company} <span className="font-normal text-plum-900/50">· {l.role}</span>
                  {l.stage ? <span className="ml-1 rounded bg-slate-100 px-1 text-[10px] dark:bg-plum-900/8">{l.stage}</span> : null}
                </p>
                {l.feedback ? <p className="mt-1 text-plum-900/50">Feedback: {l.feedback}</p> : null}
                {l.lesson ? <p className="mt-0.5 text-plum-900/75 dark:text-cream-100/60">Lesson: {l.lesson}</p> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[11px] text-plum-900/35">No rejection notes yet.</p>
        )}
      </Card>

      <Card title="Stale applications" subtitle="No movement in 14+ days">
        {data.stale.length ? (
          <ul className="space-y-1">
            {data.stale.slice(0, 6).map(({ job, days }) => (
              <li key={job.id}>
                <button type="button" onClick={() => onOpen(job.id)} className="flex w-full items-center justify-between text-[11px] hover:underline">
                  <span className="truncate">{job.company}</span>
                  <span className="tabular-nums text-amber-brand-500">{days}d</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[11px] text-plum-900/35">Nothing stale. Nice.</p>
        )}
      </Card>
      </div>
    </div>
  )
}
