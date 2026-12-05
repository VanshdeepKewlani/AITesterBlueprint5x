import { useEffect, useMemo, useState } from 'react'
import {
  CONTACT_ROLES,
  INTERVIEW_TYPES,
  CHECKLIST_ITEMS,
  STAGES,
  OUTCOMES
} from '../db/index.js'
import { formatDate, toDateInput, fromDateInput, todayInput, daysBetween } from '../utils/dates.js'
import { downloadIcs } from '../utils/ics.js'
import { fillTemplate, copyText } from '../utils/text.js'

const STAGE_RAIL = {
  Wishlist: 'bg-plum-900/30',
  Applied: 'bg-lilac-500',
  Screening: 'bg-mint-500',
  Interview: 'bg-coral-500',
  Offer: 'bg-amber-brand-500',
  Closed: 'bg-plum-900/45'
}

function Section({ title, children, action }) {
  return (
    <section className="border-t border-plum-900/10 px-5 py-4 dark:border-white/8">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wide text-plum-900/50 dark:text-cream-100/35">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}

export default function JobDetail({
  job,
  open,
  onClose,
  onOpenEdit,
  onSaveJob,
  history,
  contacts,
  interviews,
  templates,
  onSaveContact,
  onDeleteContact,
  onSaveInterview,
  onDeleteInterview,
  onPushToast,
  onAskRejection,
  knownContacts
}) {
  const [contactDraft, setContactDraft] = useState(null)
  const [interviewDraft, setInterviewDraft] = useState(null)
  const [templateId, setTemplateId] = useState('')
  const [templateContact, setTemplateContact] = useState('')

  useEffect(() => {
    setContactDraft(null)
    setInterviewDraft(null)
    setTemplateId('')
    setTemplateContact('')
  }, [job?.id, open])

  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const checklist = job?.checklist || {}
  const doneCount = CHECKLIST_ITEMS.filter((i) => checklist[i.key]).length

  const templatePreview = useMemo(() => {
    const tpl = templates.find((t) => t.id === templateId)
    if (!tpl || !job) return ''
    return fillTemplate(tpl.body, { company: job.company, role: job.role, contact: templateContact || 'there' })
  }, [templateId, templates, job, templateContact])

  if (!open || !job) return null

  function toggleChecklist(key) {
    onSaveJob({ ...job, checklist: { ...checklist, [key]: !checklist[key] } })
  }

  function saveContactDraft() {
    if (!contactDraft?.name?.trim()) {
      onPushToast('Contact needs a name', 'error')
      return
    }
    onSaveContact({ ...contactDraft, jobId: job.id, name: contactDraft.name.trim() })
    setContactDraft(null)
  }

  function saveInterviewDraft() {
    if (!interviewDraft?.datetime) {
      onPushToast('Interview needs a date and time', 'error')
      return
    }
    onSaveInterview({
      ...interviewDraft,
      jobId: job.id,
      datetime: new Date(interviewDraft.datetime).toISOString()
    })
    setInterviewDraft(null)
  }

  async function handleCopy() {
    if (!templatePreview) return
    const ok = await copyText(templatePreview)
    onPushToast(ok ? 'Template copied to clipboard' : 'Could not copy — select the text manually', ok ? 'success' : 'error')
  }

  async function handleMarkContacted(contact) {
    onSaveContact({ ...contact, lastContacted: new Date().toISOString() })
    onPushToast(`Marked ${contact.name} as contacted today`, 'success')
  }

  return (
    <div className="flex h-full flex-col bg-cream-50 dark:bg-plum-900/40">
      <header className="flex items-start justify-between gap-3 border-b border-plum-900/10 px-4 py-3 dark:border-white/8">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${STAGE_RAIL[job.status] || 'bg-plum-900/30'}`} />
            <h2 className="truncate font-display text-[15px] font-semibold tracking-[-0.01em]">{job.company}</h2>
          </div>
          <p className="truncate text-[11.5px] text-plum-900/55 dark:text-cream-100/45">{job.role}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
            <span className="chip bg-plum-900/8 text-plum-900/60 dark:bg-white/10 dark:text-cream-100/55">{job.status}</span>
            {job.outcome ? <span className="chip bg-coral-500/15 text-coral-600">{job.outcome}</span> : null}
            <span className="text-plum-900/40 dark:text-cream-100/35">{daysBetween(job.stageEnteredAt)}d in stage</span>
            {job.dateApplied ? <span className="text-plum-900/40 dark:text-cream-100/35">· {daysBetween(job.dateApplied)}d applied</span> : null}
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <button type="button" className="btn-ghost px-2 py-1 text-[11px]" onClick={() => onOpenEdit(job.id)}>Edit</button>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-plum-900/40 hover:bg-plum-900/8 dark:text-cream-100/40 dark:hover:bg-white/10" aria-label="Close inspector">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>
      </header>

        <div className="flex-1 overflow-y-auto scrollbar-thin">
          <Section title="Next action">
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                className="field text-xs"
                placeholder="e.g. Follow up with recruiter"
                value={job.nextAction || ''}
                onChange={(e) => onSaveJob({ ...job, nextAction: e.target.value })}
              />
              <input
                type="date"
                className="field text-xs"
                aria-label="Next action due date"
                value={toDateInput(job.nextActionDue)}
                onChange={(e) => onSaveJob({ ...job, nextActionDue: fromDateInput(e.target.value) })}
              />
            </div>
          </Section>

          <Section title={`Application checklist (${doneCount}/${CHECKLIST_ITEMS.length})`}>
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {CHECKLIST_ITEMS.map((item) => (
                <li key={item.key}>
                  <label className="flex cursor-pointer items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      className="h-3.5 w-3.5 accent-blue-600"
                      checked={Boolean(checklist[item.key])}
                      onChange={() => toggleChecklist(item.key)}
                    />
                    <span className={checklist[item.key] ? 'line-through text-plum-900/35' : ''}>{item.label}</span>
                  </label>
                </li>
              ))}
            </ul>
          </Section>

          <Section title={`Completed actions (${(job.completedActions || []).length})`}>
            {job.completedActions?.length ? (
              <ul className="space-y-1">
                {job.completedActions.slice().reverse().map((a, i) => (
                  <li key={`${a.completedAt}-${i}`} className="flex items-baseline gap-2 text-[11px]">
                    <span className="truncate text-plum-900/70 dark:text-cream-100/60">{a.text}</span>
                    <span className="ml-auto shrink-0 text-[10px] text-plum-900/35 dark:text-cream-100/30">
                      {formatDate(a.completedAt)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[11px] text-plum-900/35 dark:text-cream-100/30">Nothing completed yet.</p>
            )}
          </Section>

          <Section
            title={`Contacts (${contacts.length})`}
            action={
              <button type="button" className="text-[11px] font-semibold text-mint-500 hover:underline dark:text-mint-400" onClick={() => setContactDraft({ name: '', role: 'Recruiter', email: '', linkedin: '', lastContacted: '' })}>
                + Add
              </button>
            }
          >
            {contacts.length ? (
              <ul className="space-y-1.5">
                {contacts.map((c) => (
                  <li key={c.id} className="flex items-center gap-2 rounded-lg border border-plum-900/10 px-2.5 py-1.5 dark:border-white/10">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">{c.name} <span className="font-normal text-plum-900/50">· {c.role}</span></p>
                      <p className="truncate text-[10px] text-plum-900/50">
                        {c.email || 'no email'}
                        {c.lastContacted ? ` · last contacted ${formatDate(c.lastContacted)}` : ' · never contacted'}
                      </p>
                    </div>
                    <button type="button" className="shrink-0 rounded border border-plum-900/15 px-1.5 py-0.5 text-[10px] hover:bg-slate-100 dark:border-white/15 dark:hover:bg-slate-700" onClick={() => handleMarkContacted(c)}>
                      Contacted today
                    </button>
                    <button type="button" className="shrink-0 text-[10px] text-coral-600 hover:underline" onClick={() => onDeleteContact(c.id)}>Remove</button>
                  </li>
                ))}
              </ul>
            ) : <p className="text-[11px] text-plum-900/35">No contacts yet.</p>}

            {contactDraft ? (
              <div className="mt-2 space-y-2 rounded-lg bg-cream-100/70 p-2.5 dark:bg-plum-900/5">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="field text-xs" placeholder="Name *" value={contactDraft.name} onChange={(e) => setContactDraft({ ...contactDraft, name: e.target.value })} list="known-contacts" />
                  <datalist id="known-contacts">{knownContacts.map((n) => <option key={n} value={n} />)}</datalist>
                  <select className="field text-xs" value={contactDraft.role} onChange={(e) => setContactDraft({ ...contactDraft, role: e.target.value })}>
                    {CONTACT_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <input className="field text-xs" placeholder="Email" value={contactDraft.email} onChange={(e) => setContactDraft({ ...contactDraft, email: e.target.value })} />
                  <input className="field text-xs" placeholder="LinkedIn URL" value={contactDraft.linkedin} onChange={(e) => setContactDraft({ ...contactDraft, linkedin: e.target.value })} />
                </div>
                <div className="flex justify-end gap-1.5">
                  <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => setContactDraft(null)}>Cancel</button>
                  <button type="button" className="btn-primary px-2 py-1 text-xs" onClick={saveContactDraft}>Save contact</button>
                </div>
              </div>
            ) : null}
          </Section>

          <Section
            title={`Interview log (${interviews.length})`}
            action={
              <button type="button" className="text-[11px] font-semibold text-mint-500 hover:underline dark:text-mint-400" onClick={() => setInterviewDraft({ datetime: '', type: 'Technical', interviewers: '', prepNotes: '', questions: '', rating: 0, followUpSent: false })}>
                + Add round
              </button>
            }
          >
            {interviews.length ? (
              <ul className="space-y-1.5">
                {interviews.map((iv) => (
                  <li key={iv.id} className="rounded-lg border border-plum-900/10 px-2.5 py-1.5 dark:border-white/10">
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium">
                          {iv.type} · {iv.datetime ? new Date(iv.datetime).toLocaleString() : 'no date'}
                        </p>
                        {iv.interviewers ? <p className="text-[10px] text-plum-900/50">with {iv.interviewers}</p> : null}
                        {iv.questions ? <p className="mt-1 whitespace-pre-wrap text-[10px] text-plum-900/70 dark:text-cream-100/35">Q: {iv.questions}</p> : null}
                        <p className="mt-0.5 text-[10px] text-plum-900/50">
                          {iv.rating ? `${'★'.repeat(iv.rating)}` : 'not rated'}
                          {iv.followUpSent ? ' · follow-up sent' : ''}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col gap-0.5">
                        {iv.datetime ? (
                          <button type="button" className="text-[10px] text-mint-500 hover:underline dark:text-mint-400" onClick={() => downloadIcs({ interview: iv, job })}>
                            .ics
                          </button>
                        ) : null}
                        <button type="button" className="text-[10px] text-coral-600 hover:underline" onClick={() => onDeleteInterview(iv.id)}>Delete</button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="text-[11px] text-plum-900/35">No interviews logged.</p>}

            {interviewDraft ? (
              <div className="mt-2 space-y-2 rounded-lg bg-cream-100/70 p-2.5 dark:bg-plum-900/5">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="datetime-local"
                    className="field text-xs"
                    aria-label="Interview date and time"
                    value={interviewDraft.datetime || ''}
                    onChange={(e) => setInterviewDraft({ ...interviewDraft, datetime: e.target.value })}
                  />
                  <select className="field text-xs" value={interviewDraft.type} onChange={(e) => setInterviewDraft({ ...interviewDraft, type: e.target.value })}>
                    {INTERVIEW_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <input className="field text-xs" placeholder="Interviewers" value={interviewDraft.interviewers} onChange={(e) => setInterviewDraft({ ...interviewDraft, interviewers: e.target.value })} />
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-plum-900/50">How it went</span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setInterviewDraft({ ...interviewDraft, rating: n })} className={`text-sm ${interviewDraft.rating >= n ? 'text-amber-500' : 'text-slate-300 dark:text-cream-100/70'}`} aria-label={`${n} stars`}>★</button>
                    ))}
                  </div>
                </div>
                <textarea className="field h-14 resize-y text-xs" placeholder="Prep notes" value={interviewDraft.prepNotes} onChange={(e) => setInterviewDraft({ ...interviewDraft, prepNotes: e.target.value })} />
                <textarea className="field h-14 resize-y text-xs" placeholder="Questions asked" value={interviewDraft.questions} onChange={(e) => setInterviewDraft({ ...interviewDraft, questions: e.target.value })} />
                <label className="flex items-center gap-1.5 text-[11px]">
                  <input type="checkbox" className="h-3 w-3 accent-blue-600" checked={interviewDraft.followUpSent} onChange={(e) => setInterviewDraft({ ...interviewDraft, followUpSent: e.target.checked })} />
                  Follow-up sent
                </label>
                <div className="flex justify-end gap-1.5">
                  <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => setInterviewDraft(null)}>Cancel</button>
                  <button type="button" className="btn-primary px-2 py-1 text-xs" onClick={saveInterviewDraft}>Save round</button>
                </div>
              </div>
            ) : null}
          </Section>

          <Section title="Reusable templates">
            <div className="grid gap-2 sm:grid-cols-2">
              <select className="field text-xs" aria-label="Choose template" value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
                <option value="">Choose a template…</option>
                {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <input className="field text-xs" placeholder="{contact} name" value={templateContact} onChange={(e) => setTemplateContact(e.target.value)} list="known-contacts" />
            </div>
            {templatePreview ? (
              <>
                <pre className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg bg-cream-100/70 p-2.5 text-[11px] text-plum-900/80 dark:bg-plum-900/5 dark:text-cream-100/80">{templatePreview}</pre>
                <button type="button" className="btn-primary mt-1.5 px-2 py-1 text-xs" onClick={handleCopy}>Copy to clipboard</button>
              </>
            ) : null}
          </Section>

          <Section title="Stage history">
            {history.length ? (
              <ol className="space-y-1.5">
                {history.map((h) => (
                  <li key={h.id} className="flex items-center gap-2 text-[11px]">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300 dark:bg-slate-600" />
                    <span className="text-plum-900/80 dark:text-cream-100/80">
                      {h.from || 'Created'} → <strong>{h.to}</strong>
                    </span>
                    <span className="ml-auto text-plum-900/35">{formatDate(h.timestamp)}</span>
                  </li>
                ))}
              </ol>
            ) : <p className="text-[11px] text-plum-900/35">No stage changes recorded yet.</p>}
          </Section>

          {job.status === 'Closed' && job.outcome === 'Rejected' ? (
            <Section title="Rejection learning">
              <div className="space-y-2">
                <input
                  className="field text-xs"
                  placeholder="Stage reached (e.g. Technical round 2)"
                  value={job.rejection?.stageReached || ''}
                  onChange={(e) => onSaveJob({ ...job, rejection: { ...(job.rejection || {}), stageReached: e.target.value, asked: true } })}
                />
                <textarea className="field h-14 resize-y text-xs" placeholder="Feedback received" value={job.rejection?.feedback || ''} onChange={(e) => onSaveJob({ ...job, rejection: { ...(job.rejection || {}), feedback: e.target.value, asked: true } })} />
                <textarea className="field h-14 resize-y text-xs" placeholder="Lesson learned" value={job.rejection?.lesson || ''} onChange={(e) => onSaveJob({ ...job, rejection: { ...(job.rejection || {}), lesson: e.target.value, asked: true } })} />
                <p className="text-[10px] text-plum-900/35">Optional — skip anytime. Saved as you type.</p>
              </div>
            </Section>
          ) : null}

          {job.description || job.notes ? (
            <Section title="Job description & notes">
              {job.description ? <p className="mb-2 max-h-48 overflow-y-auto whitespace-pre-wrap text-[11px] text-plum-900/70 dark:text-cream-100/35">{job.description}</p> : null}
              {job.notes ? <p className="whitespace-pre-wrap text-[11px] text-plum-900/70 dark:text-cream-100/35">{job.notes}</p> : null}
            </Section>
          ) : null}

          <Section title="Status">
            <div className="flex flex-wrap gap-1.5">
              {STAGES.filter((s) => s !== 'Closed').map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={job.status === s}
                  onClick={() => onSaveJob({ ...job, status: s, stageEnteredAt: new Date().toISOString(), outcome: '' })}
                  className={`rounded border px-2 py-1 text-[10px] ${job.status === s ? 'border-mint-500 bg-mint-500/10 font-semibold text-mint-500 dark:bg-blue-950 dark:text-mint-400' : 'border-plum-900/15 hover:bg-slate-100 dark:border-white/15 dark:hover:bg-slate-700'}`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] text-plum-900/50">Close as:</span>
              {OUTCOMES.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => {
                    const closed = {
                      ...job,
                      status: 'Closed',
                      outcome: o,
                      statusAtClose: job.status,
                      stageEnteredAt: new Date().toISOString()
                    }
                    onSaveJob(closed)
                    if (o === 'Rejected') onAskRejection(closed)
                  }}
                  className="rounded border border-plum-900/15 px-2 py-1 text-[10px] hover:bg-slate-100 dark:border-white/15 dark:hover:bg-slate-700"
                >
                  {o}
                </button>
              ))}
            </div>
          </Section>
        </div>
    </div>
  )
}
