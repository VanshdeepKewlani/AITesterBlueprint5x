import { daysBetween } from './dates.js'

export function startOfWeek(date = new Date()) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export function endOfWeek(date = new Date()) {
  const d = startOfWeek(date)
  d.setDate(d.getDate() + 6)
  d.setHours(23, 59, 59, 999)
  return d
}

export function overviewStats(jobs, interviews = []) {
  const active = jobs.filter((j) => !j.archived && j.status !== 'Closed')
  const applied = jobs.filter((j) => j.dateApplied && !j.archived)

  const weekStart = startOfWeek()
  const weekEnd = endOfWeek()
  const interviewsThisWeek = interviews.filter((iv) => {
    if (!iv.datetime) return false
    const d = new Date(iv.datetime)
    return d >= weekStart && d <= weekEnd
  })

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const upcomingFollowUps = active.filter((j) => j.nextActionDue && new Date(j.nextActionDue) >= today)
  const overdueFollowUps = active.filter((j) => j.nextActionDue && new Date(j.nextActionDue) < today)

  const responded = applied.filter(
    (j) => j.status !== 'Wishlist' && (j.status !== 'Closed' || j.statusAtClose || j.outcome)
  )
  const responseRate = applied.length ? Math.round((responded.length / applied.length) * 100) : null

  const stale = active.filter((j) => (daysBetween(j.stageEnteredAt || j.dateSaved) ?? 0) >= 14)

  const byStage = active.reduce((acc, j) => {
    acc[j.status] = (acc[j.status] || 0) + 1
    return acc
  }, {})

  return {
    activeCount: active.length,
    appliedCount: applied.length,
    interviewsThisWeek: interviewsThisWeek.length,
    upcomingInterviews: interviews.filter((iv) => iv.datetime && new Date(iv.datetime) >= new Date()),
    followUps: overdueFollowUps.length + upcomingFollowUps.length,
    overdueFollowUps: overdueFollowUps.length,
    upcomingFollowUps: upcomingFollowUps.length,
    responseRate,
    respondedCount: responded.length,
    staleCount: stale.length,
    byStage,
    weekStart: weekStart.toISOString(),
    weekEnd: weekEnd.toISOString()
  }
}

export function weeklyMomentum(jobs, history = []) {
  const days = []
  const monday = startOfWeek()
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  for (let i = 0; i < 7; i += 1) {
    const d = new Date(monday)
    d.setDate(d.getDate() + i)
    const next = new Date(d)
    next.setDate(next.getDate() + 1)
    const added = jobs.filter((j) => {
      const t = new Date(j.dateSaved)
      return t >= d && t < next
    }).length
    const completed = history.filter((h) => {
      const t = new Date(h.timestamp)
      return h.to && t >= d && t < next
    }).length
    days.push({ label: labels[i], added, completed })
  }

  const totalAdded = days.reduce((s, d) => s + d.added, 0)
  const totalCompleted = days.reduce((s, d) => s + d.completed, 0)
  return { days, totalAdded, totalCompleted }
}

export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export function longDate(date = new Date()) {
  return date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
}

export function copilotSuggestions(jobs, stats) {
  const out = []
  const active = jobs.filter((j) => !j.archived && j.status !== 'Closed')

  const overdue = active.filter((j) => j.nextActionDue && new Date(j.nextActionDue) < new Date())
  if (overdue.length) {
    out.push({
      label: `Review ${overdue.length} overdue follow-up${overdue.length > 1 ? 's' : ''}`,
      detail: overdue.slice(0, 2).map((j) => j.company).join(', '),
      view: 'board',
      action: 'overdue',
      jobId: overdue[0].id
    })
  }

  const nextInterview = stats.upcomingInterviews
    .sort((a, b) => a.datetime.localeCompare(b.datetime))[0]
  if (nextInterview) {
    out.push({
      label: 'Prep for the next interview',
      detail: new Date(nextInterview.datetime).toLocaleString(),
      view: 'board',
      action: 'job',
      jobId: nextInterview.jobId
    })
  }

  if (stats.staleCount) {
    const stalest = active
      .filter((j) => j.status !== 'Wishlist' && (daysBetween(j.stageEnteredAt || j.dateSaved) ?? 0) >= 14)
      .sort((a, b) => (daysBetween(b.stageEnteredAt || b.dateSaved) ?? 0) - (daysBetween(a.stageEnteredAt || a.dateSaved) ?? 0))[0]
    out.push({
      label: `${stats.staleCount} application${stats.staleCount > 1 ? 's' : ''} gone quiet`,
      detail: 'No movement in 14+ days',
      view: 'board',
      action: 'stale',
      jobId: stalest?.id
    })
  }

  if (stats.responseRate != null) {
    out.push({
      label: 'Check response rate by source',
      detail: `${stats.responseRate}% overall`,
      view: 'dashboard',
      action: 'insights'
    })
  }

  return out.slice(0, 4)
}
