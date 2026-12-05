import { daysBetween } from './dates.js'

export const FOLLOW_UP_AFTER_DAYS = 7
export const THANK_YOU_WITHIN_HOURS = 24
export const GHOST_AFTER_DAYS = 21

export function addDays(iso, days) {
  const d = iso ? new Date(iso) : new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

export function addHours(iso, hours) {
  const d = iso ? new Date(iso) : new Date()
  d.setHours(d.getHours() + hours)
  return d.toISOString()
}

export function suggestedAction(job, interviews = []) {
  if (!job) return null
  const { status, dateApplied } = job

  if (status === 'Applied' && dateApplied) {
    const waited = daysBetween(dateApplied)
    if (waited != null && waited >= FOLLOW_UP_AFTER_DAYS) {
      return { text: `Follow up with ${job.company}`, due: addDays(dateApplied, FOLLOW_UP_AFTER_DAYS), reason: 'follow-up 7 days after applying' }
    }
  }

  if (status === 'Interview') {
    const latest = interviews
      .filter((i) => i.datetime && new Date(i.datetime).getTime() <= Date.now())
      .sort((a, b) => b.datetime.localeCompare(a.datetime))[0]
    if (latest && !job.checklist?.thankYouSent) {
      return { text: `Send a thank-you to ${job.company}`, due: addHours(latest.datetime, THANK_YOU_WITHIN_HOURS), reason: 'thank-you within 24 hours of an interview' }
    }
  }

  if (status === 'Applied' || status === 'Screening') {
    const silent = daysBetween(job.stageEnteredAt || dateApplied)
    if (silent != null && silent >= GHOST_AFTER_DAYS) {
      return {
        text: `Mark ${job.company} as Ghosted?`,
        due: new Date().toISOString(),
        reason: '21 days of silence — you decide, the app never changes status on its own',
        suggestsOutcome: 'Ghosted'
      }
    }
  }

  return null
}

export function reminderBuckets(jobs, interviewsByJob = {}) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const overdue = []
  const dueToday = []
  const upcoming = []

  for (const job of jobs) {
    if (!job.nextActionDue || job.status === 'Closed') continue
    const due = new Date(job.nextActionDue)
    if (Number.isNaN(due.getTime())) continue
    due.setHours(0, 0, 0, 0)
    const entry = { job, due: job.nextActionDue }
    if (due.getTime() < today.getTime()) overdue.push(entry)
    else if (due.getTime() === today.getTime()) dueToday.push(entry)
    else upcoming.push(entry)
  }

  const suggestions = []
  for (const job of jobs) {
    if (job.status === 'Closed') continue
    const s = suggestedAction(job, interviewsByJob[job.id] || [])
    if (s && !job.nextActionDue) suggestions.push({ job, ...s })
  }

  upcoming.sort((a, b) => a.due.localeCompare(b.due))
  return { overdue, dueToday, upcoming, suggestions }
}
