import { STAGES } from '../db/index.js'
import { daysBetween } from './dates.js'

const PIPELINE = ['Wishlist', 'Applied', 'Screening', 'Interview', 'Offer']
const RESPONDED = new Set(['Screening', 'Interview', 'Offer', 'Closed'])

function stageIndex(status) {
  return STAGES.indexOf(status)
}

export function reachedStage(job, status) {
  if (job.status === 'Closed') {
    return job.reachedStages ? job.reachedStages.includes(status) : stageIndex(status) <= 1
  }
  return stageIndex(job.status) >= stageIndex(status)
}

export function funnel(jobs, history = []) {
  const reachedByJob = new Map()
  for (const h of history) {
    if (!reachedByJob.has(h.jobId)) reachedByJob.set(h.jobId, new Set(['Wishlist']))
    const set = reachedByJob.get(h.jobId)
    set.add(h.from)
    set.add(h.to)
  }

  const counts = PIPELINE.map((stage) => {
    const n = jobs.filter((j) => {
      if (j.status === 'Closed') {
        // Closed is the last stage index, so "current status" says nothing about
        // how far this one got. Prefer recorded history, then the stage it closed from.
        const reached = reachedByJob.get(j.id)
        if (reached?.has(stage)) return true
        const atClose = j.statusAtClose ? STAGES.indexOf(j.statusAtClose) : -1
        if (atClose >= 0) return atClose >= stageIndex(stage)
        if (stage === 'Applied') return Boolean(j.dateApplied)
        return false
      }
      return stageIndex(j.status) >= stageIndex(stage)
    }).length
    return { stage, count: n }
  })

  return counts.map((row, i) => {
    const prev = i === 0 ? null : counts[i - 1].count
    return {
      ...row,
      conversion: i === 0 ? 100 : prev > 0 ? Math.round((row.count / prev) * 100) : 0,
      overall: counts[0].count ? Math.round((row.count / counts[0].count) * 100) : 0
    }
  })
}

export function weeklyApplications(jobs, goal = 5) {
  const weeks = []
  const now = new Date()
  now.setHours(0, 0, 0, 0)

  for (let i = 7; i >= 0; i -= 1) {
    const end = new Date(now)
    end.setDate(end.getDate() - i * 7)
    const start = new Date(end)
    start.setDate(start.getDate() - 6)
    const count = jobs.filter((j) => {
      if (!j.dateApplied) return false
      const d = new Date(j.dateApplied)
      return d >= start && d <= end
    }).length
    weeks.push({
      label: `${start.getMonth() + 1}/${start.getDate()}`,
      count,
      met: count >= goal,
      start: start.toISOString(),
      end: end.toISOString()
    })
  }

  const thisWeek = weeks[weeks.length - 1]
  let streak = 0
  for (let i = weeks.length - 1; i >= 0; i -= 1) {
    if (weeks[i].count > 0) streak += 1
    else break
  }

  return { weeks, goal, streak, thisWeek }
}

function rate(group) {
  if (!group.length) return null
  const responded = group.filter((j) => RESPONDED.has(j.status) || j.status === 'Closed').length
  const closed = group.filter((j) => j.status === 'Closed').length
  return {
    total: group.length,
    responded,
    rate: Math.round((responded / group.length) * 100),
    closed
  }
}

export function responseBy(jobs, keyFn, label = 'Unknown') {
  const groups = new Map()
  for (const job of jobs) {
    const raw = keyFn(job)
    const keys = Array.isArray(raw) ? raw : [raw]
    for (const k of keys) {
      const label2 = k && String(k).trim() ? String(k).trim() : label
      if (!groups.has(label2)) groups.set(label2, [])
      groups.get(label2).push(job)
    }
  }
  return [...groups.entries()]
    .map(([name, group]) => ({ name, ...rate(group) }))
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total)
}

export function responseByWorkType(jobs) {
  const remote = []
  const onsite = []
  for (const job of jobs) {
    const isRemote =
      job.workMode === 'Remote' ||
      (job.locations || []).some((l) => l.toLowerCase().includes('remote'))
    if (isRemote) remote.push(job)
    else onsite.push(job)
  }
  return [
    { name: 'Remote', ...rate(remote) },
    { name: 'On-site / Hybrid', ...rate(onsite) }
  ].filter((r) => r.total > 0)
}

export function averageDaysInStage(jobs) {
  return STAGES.filter((s) => s !== 'Closed').map((stage) => {
    const rows = jobs.filter((j) => j.status === stage && j.stageEnteredAt)
    if (!rows.length) return { stage, avg: null, count: 0 }
    const total = rows.reduce((sum, j) => sum + (daysBetween(j.stageEnteredAt) || 0), 0)
    return { stage, avg: Math.round((total / rows.length) * 10) / 10, count: rows.length }
  })
}

export function rejectionInsights(jobs) {
  const rejected = jobs.filter((j) => j.status === 'Closed' && j.outcome === 'Rejected')
  const byStage = new Map()
  for (const job of rejected) {
    const stage = job.rejection?.stageReached?.trim() || job.status
    const key = stage || 'Not recorded'
    byStage.set(key, (byStage.get(key) || 0) + 1)
  }

  const lessons = rejected
    .map((j) => ({
      company: j.company,
      role: j.role,
      stage: j.rejection?.stageReached || '',
      feedback: j.rejection?.feedback || '',
      lesson: j.rejection?.lesson || ''
    }))
    .filter((r) => r.stage || r.feedback || r.lesson)

  return {
    total: rejected.length,
    stages: [...byStage.entries()].map(([stage, count]) => ({ stage, count })).sort((a, b) => b.count - a.count),
    lessons
  }
}

export function dropOffStage(jobs) {
  const closed = jobs.filter((j) => j.status === 'Closed')
  if (!closed.length) return null
  const counts = STAGES.map((s) => ({
    stage: s,
    count: closed.filter((j) => (j.statusAtClose || '') === s).length
  })).filter((c) => c.count > 0)
  if (!counts.length) return null
  return counts.sort((a, b) => b.count - a.count)[0]
}

export function staleJobs(jobs, days = 14) {
  const exempt = new Set(['Wishlist', 'Closed'])
  return jobs
    .filter((j) => !j.archived && !exempt.has(j.status))
    .map((j) => ({ job: j, days: daysBetween(j.stageEnteredAt || j.dateSaved) }))
    .filter((r) => r.days != null && r.days >= days)
    .sort((a, b) => b.days - a.days)
}

export function topPriorities(jobs, limit = 3) {
  const scored = []
  for (const job of jobs) {
    if (job.archived || job.status === 'Closed') continue
    let score = 0
    const days = daysBetween(job.stageEnteredAt || job.dateSaved) ?? 0
    if (job.priority === 'High') score += 40
    else if (job.priority === 'Medium') score += 20
    if (job.nextActionDue) {
      const due = daysBetween(job.nextActionDue)
      if (due != null && new Date(job.nextActionDue) <= new Date()) score += 50
      else score += 10
    }
    if (job.status === 'Offer') score += 35
    if (job.status === 'Interview') score += 25
    if (days >= 14) score += 15
    if (job.fitScore) score += job.fitScore * 2
    scored.push({ job, score, days })
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit)
}

export function weeklyReviewData(jobs, history = []) {
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)

  const moved = jobs.filter((j) => j.stageEnteredAt && new Date(j.stageEnteredAt) >= weekAgo)
  const recentHistory = history.filter((h) => h.timestamp && new Date(h.timestamp) >= weekAgo)
  const stale = staleJobs(jobs)
  return {
    moved,
    transitions: recentHistory.length,
    stale,
    priorities: topPriorities(jobs)
  }
}
