function pad(n) {
  return String(n).padStart(2, '0')
}

function toIcsDate(iso) {
  const d = new Date(iso)
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`
  )
}

function escapeText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

export function buildIcs({ interview, job }) {
  const start = new Date(interview.datetime)
  const end = new Date(start.getTime() + 60 * 60 * 1000)
  const summary = `${interview.type || 'Interview'} — ${job?.company || ''} (${job?.role || ''})`
  const descriptionParts = []
  if (interview.interviewers) descriptionParts.push(`Interviewers: ${interview.interviewers}`)
  if (interview.prepNotes) descriptionParts.push(`Prep: ${interview.prepNotes}`)
  if (job?.url) descriptionParts.push(`Job: ${job.url}`)

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Job Search Tracker//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${interview.id || crypto.randomUUID()}@job-tracker`,
    `DTSTAMP:${toIcsDate(new Date().toISOString())}`,
    `DTSTART:${toIcsDate(start.toISOString())}`,
    `DTEND:${toIcsDate(end.toISOString())}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(descriptionParts.join('\n'))}`
  ]
  if (job?.company) lines.push(`LOCATION:${escapeText(job.company)}`)
  lines.push('BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:Interview reminder', 'END:VALARM')
  lines.push('END:VEVENT', 'END:VCALENDAR')
  return lines.join('\r\n')
}

export function downloadIcs({ interview, job }) {
  const ics = buildIcs({ interview, job })
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const stamp = (interview.datetime || '').slice(0, 10) || 'interview'
  a.href = url
  a.download = `${(job?.company || 'interview').replace(/[^\w-]+/g, '-')}-${stamp}.ics`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return ics
}
