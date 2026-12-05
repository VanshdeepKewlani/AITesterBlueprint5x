import { useEffect, useMemo, useState } from 'react'
import { DEFAULT_OFFER_CRITERIA, CURRENCIES } from '../db/index.js'
import { getSetting, setSetting } from '../db/index.js'

function num(v) {
  const n = Number(String(v || '').replace(/[^\d.]/g, ''))
  return Number.isFinite(n) ? n : 0
}

export default function OfferComparison({ open, offers, onClose, onSaveJob }) {
  const [criteria, setCriteria] = useState(DEFAULT_OFFER_CRITERIA)

  useEffect(() => {
    if (!open) return
    getSetting('offerCriteria', DEFAULT_OFFER_CRITERIA)
      .then((saved) => setCriteria(Array.isArray(saved) && saved.length ? saved : DEFAULT_OFFER_CRITERIA))
      .catch(() => setCriteria(DEFAULT_OFFER_CRITERIA))
  }, [open])

  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const totalWeight = criteria.reduce((sum, c) => sum + Number(c.weight || 0), 0)

  const scored = useMemo(
    () =>
      offers.map((job) => {
        let score = 0
        for (const c of criteria) {
          const raw = job.offer?.scores?.[c.key] ?? 0
          score += (Number(raw) / 5) * Number(c.weight || 0)
        }
        return { job, score: totalWeight ? (score / totalWeight) * 100 : 0 }
      }),
    [offers, criteria, totalWeight]
  )

  if (!open) return null

  function updateWeight(key, weight) {
    const next = criteria.map((c) => (c.key === key ? { ...c, weight: Number(weight) } : c))
    setCriteria(next)
    setSetting('offerCriteria', next)
  }

  function setScore(job, key, value) {
    onSaveJob({
      ...job,
      offer: { ...(job.offer || {}), scores: { ...(job.offer?.scores || {}), [key]: Number(value) } }
    })
  }

  const best = scored.reduce((acc, s) => (!acc || s.score > acc.score ? s : acc), null)

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4">
      <button type="button" aria-label="Close comparison" onClick={onClose} className="fixed inset-0 bg-plum-950/45" />
      <div role="dialog" aria-modal="true" aria-labelledby="offer-title" className="card-surface relative mx-auto my-6 w-full max-w-4xl p-5">
        <div className="flex items-start justify-between">
          <div>
            <h2 id="offer-title" className="text-base font-semibold">Offer comparison</h2>
            <p className="mt-0.5 text-xs text-plum-900/50 dark:text-cream-100/35">
              Rate each offer 1–5 per criterion. Weights decide the final score. {offers.length} of 2–4 offers.
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1.5 text-plum-900/50 hover:bg-slate-100 dark:hover:bg-plum-900/10" aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>

        {!offers.length ? (
          <p className="mt-4 rounded-lg bg-cream-100/70 p-3 text-xs text-plum-900/70 dark:bg-plum-900/5 dark:text-cream-100/80">
            Move at least one job into the Offer stage to compare offers here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-xs">
              <thead>
                <tr>
                  <th className="border-b border-plum-900/10 py-2 pr-2 text-left text-[10px] font-bold uppercase text-plum-900/50 dark:border-white/10">
                    Criterion / weight
                  </th>
                  {offers.map((job) => (
                    <th key={job.id} className="border-b border-plum-900/10 px-2 py-2 text-left dark:border-white/10">
                      <div className="text-[11px] font-semibold">{job.company}</div>
                      <div className="text-[10px] font-normal text-plum-900/50">{job.role}</div>
                      <div className="mt-1 space-y-0.5 text-[10px] font-normal text-plum-900/50">
                        {job.offer?.base ? <div>Base: {job.offer.base}</div> : null}
                        {job.offer?.bonus ? <div>Bonus: {job.offer.bonus}</div> : null}
                        {job.offer?.equity ? <div>Equity: {job.offer.equity}</div> : null}
                        {job.offer?.joiningDate ? <div>Join: {job.offer.joiningDate}</div> : null}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {criteria.map((c) => (
                  <tr key={c.key}>
                    <td className="border-b border-slate-100 py-1.5 pr-2 dark:border-white/8">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px]">{c.label}</span>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          aria-label={`${c.label} weight`}
                          className="w-12 rounded border border-plum-900/15 px-1 py-0.5 text-[10px] dark:border-white/15 dark:bg-plum-900"
                          value={c.weight}
                          onChange={(e) => updateWeight(c.key, e.target.value)}
                        />
                      </div>
                    </td>
                    {offers.map((job) => (
                      <td key={job.id} className="border-b border-slate-100 px-2 py-1.5 dark:border-white/8">
                        <select
                          aria-label={`${job.company} ${c.label} score`}
                          className="rounded border border-plum-900/15 px-1 py-0.5 text-[10px] dark:border-white/15 dark:bg-plum-900"
                          value={job.offer?.scores?.[c.key] ?? 0}
                          onChange={(e) => setScore(job, c.key, e.target.value)}
                        >
                          {[0, 1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n === 0 ? '—' : n}</option>)}
                        </select>
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td className="py-2 pr-2 text-[11px] font-bold">Weighted score</td>
                  {scored.map(({ job, score }) => (
                    <td key={job.id} className="px-2 py-2">
                      <span className={`text-sm font-bold ${best?.job.id === job.id ? 'text-mint-500 dark:text-emerald-400' : ''}`}>
                        {score.toFixed(0)}%
                      </span>
                      {best?.job.id === job.id ? <span className="ml-1 text-[10px] text-mint-500 dark:text-emerald-400">best</span> : null}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
            <p className="mt-2 text-[10px] text-plum-900/35">Weights total {totalWeight}. Scores are normalised so the best offer reads 100%.</p>
          </div>
        )}

        <div className="mt-4 space-y-3">
          {offers.map((job) => (
            <div key={job.id} className="rounded-lg border border-plum-900/10 p-2.5 dark:border-white/10">
              <h3 className="mb-1.5 text-[11px] font-semibold">{job.company} — offer details</h3>
              <div className="grid gap-2 sm:grid-cols-3">
                <input className="field text-xs" placeholder="Base" value={job.offer?.base || ''} onChange={(e) => onSaveJob({ ...job, offer: { ...(job.offer || {}), base: e.target.value } })} />
                <input className="field text-xs" placeholder="Bonus" value={job.offer?.bonus || ''} onChange={(e) => onSaveJob({ ...job, offer: { ...(job.offer || {}), bonus: e.target.value } })} />
                <input className="field text-xs" placeholder="Equity" value={job.offer?.equity || ''} onChange={(e) => onSaveJob({ ...job, offer: { ...(job.offer || {}), equity: e.target.value } })} />
                <input className="field text-xs" placeholder="Benefits" value={job.offer?.benefits || ''} onChange={(e) => onSaveJob({ ...job, offer: { ...(job.offer || {}), benefits: e.target.value } })} />
                <input type="date" className="field text-xs" aria-label="Joining date" value={job.offer?.joiningDate || ''} onChange={(e) => onSaveJob({ ...job, offer: { ...(job.offer || {}), joiningDate: e.target.value } })} />
                <input type="date" className="field text-xs" aria-label="Decision deadline" value={job.offer?.decisionDeadline || ''} onChange={(e) => onSaveJob({ ...job, offer: { ...(job.offer || {}), decisionDeadline: e.target.value } })} />
              </div>
              <textarea
                className="field mt-2 h-12 resize-y text-xs"
                placeholder="Negotiation notes"
                value={job.offer?.negotiationNotes || ''}
                onChange={(e) => onSaveJob({ ...job, offer: { ...(job.offer || {}), negotiationNotes: e.target.value } })}
              />
              <label className="mt-1.5 flex items-center gap-1.5 text-[11px]">
                <input type="checkbox" className="h-3 w-3 accent-blue-600" checked={Boolean(job.offer?.inWriting)} onChange={(e) => onSaveJob({ ...job, offer: { ...(job.offer || {}), inWriting: e.target.checked } })} />
                Offer received in writing
              </label>
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-end">
          <button type="button" className="btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}

export function OfferFields({ job, onSaveJob }) {
  const offer = job.offer || {}
  const update = (patch) => onSaveJob({ ...job, offer: { ...offer, ...patch } })
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <input className="field text-xs" placeholder="Base" value={offer.base || ''} onChange={(e) => update({ base: e.target.value })} />
        <input className="field text-xs" placeholder="Bonus" value={offer.bonus || ''} onChange={(e) => update({ bonus: e.target.value })} />
        <input className="field text-xs" placeholder="Equity" value={offer.equity || ''} onChange={(e) => update({ equity: e.target.value })} />
        <input className="field text-xs" placeholder="Benefits" value={offer.benefits || ''} onChange={(e) => update({ benefits: e.target.value })} />
        <input type="date" className="field text-xs" aria-label="Joining date" value={offer.joiningDate || ''} onChange={(e) => update({ joiningDate: e.target.value })} />
        <input type="date" className="field text-xs" aria-label="Decision deadline" value={offer.decisionDeadline || ''} onChange={(e) => update({ decisionDeadline: e.target.value })} />
      </div>
      <textarea className="field h-12 resize-y text-xs" placeholder="Negotiation notes" value={offer.negotiationNotes || ''} onChange={(e) => update({ negotiationNotes: e.target.value })} />
      <label className="flex items-center gap-1.5 text-[11px]">
        <input type="checkbox" className="h-3 w-3 accent-blue-600" checked={Boolean(offer.inWriting)} onChange={(e) => update({ inWriting: e.target.checked })} />
        Offer received in writing
      </label>
    </div>
  )
}
