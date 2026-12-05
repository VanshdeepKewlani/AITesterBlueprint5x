import { useEffect, useMemo, useRef, useState } from 'react'
import {
  STAGES,
  OUTCOMES,
  SOURCES,
  WORK_MODES,
  PRIORITIES,
  CURRENCIES,
  splitLocations
} from '../db/index.js'
import { fromDateInput, isValidUrl, toDateInput, todayInput } from '../utils/dates.js'

function emptyDraft(status) {
  return {
    id: crypto.randomUUID(),
    company: '',
    role: '',
    url: '',
    source: 'LinkedIn',
    location: '',
    workMode: 'Not specified',
    salary: '',
    currency: '₹',
    resume: '',
    dateSaved: new Date().toISOString(),
    dateApplied: '',
    description: '',
    notes: '',
    priority: 'Medium',
    fitScore: 0,
    status: status || 'Wishlist',
    outcome: '',
    stageEnteredAt: new Date().toISOString()
  }
}

export default function JobForm({
  open,
  initialJob,
  defaultStatus,
  knownLocations,
  knownResumes,
  knownJobs,
  resumes,
  onClose,
  onSave,
  onDeleteRequest
}) {
  const [draft, setDraft] = useState(() => initialJob || emptyDraft(defaultStatus))
  const [errors, setErrors] = useState({})
  const [newResume, setNewResume] = useState(false)
  const [saving, setSaving] = useState(false)
  const firstFieldRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setDraft(initialJob || emptyDraft(defaultStatus))
    setErrors({})
    setNewResume(false)
    setSaving(false)
    const t = setTimeout(() => firstFieldRef.current?.focus(), 80)
    return () => clearTimeout(t)
  }, [open, initialJob, defaultStatus])

  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const derivedLocations = useMemo(() => splitLocations(draft.location), [draft.location])
  const remoteDetected = derivedLocations.some((l) => l.toLowerCase().includes('remote'))

  const duplicates = useMemo(() => {
    if (initialJob) return []
    const company = draft.company.trim().toLowerCase()
    const role = draft.role.trim().toLowerCase()
    if (!company || !role) return []
    return (knownJobs || []).filter(
      (j) =>
        j.id !== draft.id &&
        j.company.trim().toLowerCase() === company &&
        j.role.trim().toLowerCase() === role
    )
  }, [draft.company, draft.role, draft.id, knownJobs, initialJob])

  if (!open) return null

  function set(field, value) {
    setDraft((d) => ({ ...d, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  function validate() {
    const next = {}
    if (!draft.company.trim()) next.company = 'Company is required'
    if (!draft.role.trim()) next.role = 'Role is required'
    if (!isValidUrl(draft.url)) next.url = 'Enter a valid http(s) URL'
    if (draft.location.length > 300) next.location = 'Keep location under 300 characters'
    if (
      draft.dateApplied &&
      new Date(draft.dateApplied).getTime() < new Date(draft.dateSaved).getTime()
    ) {
      next.dateApplied = 'Date applied cannot be before date saved'
    }
    if (draft.status === 'Closed' && !draft.outcome) {
      next.outcome = 'Choose an outcome for Closed'
    }
    setErrors(next)
    if (Object.keys(next).length) {
      const first = document.querySelector('[aria-invalid="true"]')
      first?.focus()
      return false
    }
    return true
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const isNewStage = draft.status !== 'Wishlist'
      const payload = {
        ...draft,
        company: draft.company.trim(),
        role: draft.role.trim(),
        url: draft.url.trim(),
        location: draft.location.slice(0, 300),
        dateApplied:
          isNewStage && !draft.dateApplied ? new Date().toISOString() : draft.dateApplied,
        outcome: draft.status === 'Closed' ? draft.outcome : ''
      }
      await onSave(payload)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  const isEditing = Boolean(initialJob)
  const appliedDisabled = draft.status === 'Wishlist'

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <button
        type="button"
        aria-label="Close panel"
        onClick={onClose}
        className="absolute inset-0 bg-plum-900/40 backdrop-blur-[1px]"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={isEditing ? 'Edit job' : 'Add job'}
        className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-2xl dark:bg-plum-900"
      >
        <header className="flex items-center justify-between border-b border-plum-900/10 px-5 py-3.5 dark:border-white/8">
          <h2 className="text-base font-semibold">{isEditing ? 'Edit job' : 'Add job'}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-plum-900/50 hover:bg-slate-100 dark:hover:bg-plum-900/10"
            aria-label="Close"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>

        <form id="job-form" onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-5 py-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="f-company">Company *</label>
              <input
                id="f-company"
                ref={firstFieldRef}
                className="field"
                value={draft.company}
                aria-invalid={errors.company ? 'true' : 'false'}
                onChange={(e) => set('company', e.target.value)}
                placeholder="Acme Corp"
              />
              {errors.company ? <p className="mt-1 text-xs text-coral-600">{errors.company}</p> : null}
            </div>
            <div>
              <label className="label" htmlFor="f-role">Role *</label>
              <input
                id="f-role"
                className="field"
                value={draft.role}
                aria-invalid={errors.role ? 'true' : 'false'}
                onChange={(e) => set('role', e.target.value)}
                placeholder="Senior QA Engineer"
              />
              {errors.role ? <p className="mt-1 text-xs text-coral-600">{errors.role}</p> : null}
            </div>
          </div>

          {duplicates.length ? (
            <p className="rounded-lg border border-amber-brand-300 bg-amber-brand-400/10 px-2.5 py-2 text-[11px] text-amber-900 dark:border-amber-brand-800 dark:bg-amber-950/60 dark:text-amber-200" role="status">
              <strong>Possible duplicate.</strong> You already have {duplicates.length} card
              {duplicates.length > 1 ? 's' : ''} for {draft.company} — {draft.role} (currently {duplicates[0].status}).
              Saving is still allowed.
            </p>
          ) : null}

          <div>
            <label className="label" htmlFor="f-url">Job URL</label>
            <input
              id="f-url"
              className="field"
              value={draft.url}
              aria-invalid={errors.url ? 'true' : 'false'}
              onChange={(e) => set('url', e.target.value)}
              placeholder="https://company.com/careers/job/123"
            />
            {errors.url ? <p className="mt-1 text-xs text-coral-600">{errors.url}</p> : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="f-source">Source</label>
              <select id="f-source" className="field" value={draft.source} onChange={(e) => set('source', e.target.value)}>
                {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="f-priority">Priority</label>
              <select id="f-priority" className="field" value={draft.priority} onChange={(e) => set('priority', e.target.value)}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="f-location">
              Location
              <span className="ml-1 font-normal text-plum-900/35">(optional, {draft.location.length}/300)</span>
            </label>
            <input
              id="f-location"
              className="field"
              list="known-locations"
              value={draft.location}
              aria-invalid={errors.location ? 'true' : 'false'}
              aria-describedby="loc-help"
              maxLength={400}
              onChange={(e) => { set('location', e.target.value.slice(0, 300)) }}
              placeholder="Bengaluru, Pune, Hyderabad / Remote (India) / Remote, London"
            />
            <datalist id="known-locations">
              {knownLocations.map((loc) => <option key={loc} value={loc} />)}
            </datalist>
            <p id="loc-help" className="mt-1 text-[11px] text-plum-900/50 dark:text-cream-100/35">
              Separate multiple places with commas, semicolons or slashes.
              {derivedLocations.length > 0
                ? ` Parsed: ${derivedLocations.map((l) => `"${l}"`).join(', ')}`
                : ''}
              {remoteDetected ? ' · Remote badge will show' : ''}
            </p>
            {errors.location ? <p className="mt-1 text-xs text-coral-600">{errors.location}</p> : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="f-workmode">Work mode</label>
              <select id="f-workmode" className="field" value={draft.workMode} onChange={(e) => set('workMode', e.target.value)}>
                {WORK_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="f-salary">Salary range</label>
              <div className="flex gap-1.5">
                <select
                  id="f-currency"
                  aria-label="Currency"
                  className="field w-16 shrink-0 px-1.5"
                  value={draft.currency}
                  onChange={(e) => set('currency', e.target.value)}
                >
                  {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input
                  id="f-salary"
                  className="field"
                  value={draft.salary}
                  onChange={(e) => set('salary', e.target.value)}
                  placeholder="18-24 LPA"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="f-resume">Resume used</label>
            {newResume || !(knownResumes.length || resumes?.length) ? (
              <div className="flex gap-1.5">
                <input
                  id="f-resume"
                  className="field"
                  value={draft.resume}
                  onChange={(e) => set('resume', e.target.value)}
                  placeholder="e.g. QA_Senior_2026.pdf"
                />
                {knownResumes.length || resumes?.length ? (
                  <button type="button" className="btn-ghost shrink-0" onClick={() => { setNewResume(false); set('resume', '') }}>
                    Pick
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="flex gap-1.5">
                <select
                  id="f-resume"
                  className="field"
                  value={draft.resume}
                  onChange={(e) => set('resume', e.target.value)}
                >
                  <option value="">None</option>
                  {[...new Set([...(resumes || []).map((r) => r.name), ...knownResumes])].map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <button type="button" className="btn-ghost shrink-0" onClick={() => setNewResume(true)}>
                  + New
                </button>
              </div>
            )}
            {resumes?.length ? (
              <p className="mt-1 text-[10px] text-plum-900/35">
                {resumes.length} PDF{resumes.length === 1 ? '' : 's'} attached in the resume manager.
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="f-datesaved">Date saved</label>
              <input
                id="f-datesaved"
                type="date"
                className="field"
                value={toDateInput(draft.dateSaved)}
                max={todayInput()}
                onChange={(e) => set('dateSaved', fromDateInput(e.target.value) || draft.dateSaved)}
              />
            </div>
            <div>
              <label className="label" htmlFor="f-dateapplied">
                Date applied {appliedDisabled ? <span className="font-normal text-plum-900/35">(Wishlist)</span> : null}
              </label>
              <input
                id="f-dateapplied"
                type="date"
                className="field"
                disabled={appliedDisabled}
                aria-invalid={errors.dateApplied ? 'true' : 'false'}
                value={toDateInput(draft.dateApplied)}
                onChange={(e) => set('dateApplied', fromDateInput(e.target.value))}
              />
              {errors.dateApplied ? <p className="mt-1 text-xs text-coral-600">{errors.dateApplied}</p> : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="f-status">Status</label>
              <select id="f-status" className="field" value={draft.status} onChange={(e) => set('status', e.target.value)}>
                {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="f-outcome">Outcome</label>
              <select
                id="f-outcome"
                className="field"
                value={draft.outcome}
                disabled={draft.status !== 'Closed'}
                aria-invalid={errors.outcome ? 'true' : 'false'}
                onChange={(e) => set('outcome', e.target.value)}
              >
                <option value="">{draft.status === 'Closed' ? 'Choose…' : '—'}</option>
                {OUTCOMES.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              {errors.outcome ? <p className="mt-1 text-xs text-coral-600">{errors.outcome}</p> : null}
            </div>
          </div>

          <div>
            <span className="label">Fit score</span>
            <div className="flex items-center gap-1" role="group" aria-label="Fit score">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => set('fitScore', draft.fitScore === n ? 0 : n)}
                  aria-label={`${n} star${n > 1 ? 's' : ''}`}
                  aria-pressed={draft.fitScore === n}
                  className={`rounded p-0.5 text-lg leading-none transition-colors ${
                    draft.fitScore >= n ? 'text-amber-500' : 'text-slate-300 dark:text-cream-100/70'
                  }`}
                >
                  ★
                </button>
              ))}
              {draft.fitScore ? (
                <button type="button" className="ml-2 text-[11px] text-plum-900/50 underline" onClick={() => set('fitScore', 0)}>
                  clear
                </button>
              ) : null}
            </div>
          </div>

          <div>
            <label className="label" htmlFor="f-description">Job description</label>
            <textarea
              id="f-description"
              className="field h-24 resize-y"
              value={draft.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="Paste the full job description — postings get taken down."
            />
          </div>

          <div>
            <label className="label" htmlFor="f-notes">Notes</label>
            <textarea
              id="f-notes"
              className="field h-20 resize-y"
              value={draft.notes}
              onChange={(e) => set('notes', e.target.value)}
              placeholder="Referral contact, recruiter name, anything useful."
            />
          </div>
        </form>

        <footer className="flex items-center gap-2 border-t border-plum-900/10 px-5 py-3 dark:border-white/8">
          {isEditing ? (
            <button
              type="button"
              className="btn text-coral-600 hover:bg-coral-500/10 dark:hover:bg-red-950"
              onClick={() => onDeleteRequest(draft)}
            >
              Delete
            </button>
          ) : null}
          <div className="ml-auto flex gap-2">
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" form="job-form" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </footer>
      </aside>
    </div>
  )
}
