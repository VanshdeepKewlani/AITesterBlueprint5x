import { openDB } from 'idb'

export const DB_NAME = 'job-tracker-v2'
export const DB_VERSION = 4

export const STAGES = ['Wishlist', 'Applied', 'Screening', 'Interview', 'Offer', 'Closed']

export const OUTCOMES = ['Rejected', 'Ghosted', 'Withdrawn', 'Declined Offer', 'Accepted']

export const SOURCES = ['LinkedIn', 'Referral', 'Company site', 'Recruiter', 'Job board', 'Other']

export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite', 'Not specified']

export const PRIORITIES = ['High', 'Medium', 'Low']

export const CURRENCIES = ['₹', '$', '€', '£']

export const SORTS = {
  newest: 'Newest',
  oldest: 'Oldest',
  priority: 'Priority',
  fit: 'Fit score'
}

export const CONTACT_ROLES = ['Recruiter', 'Hiring manager', 'Referrer', 'Interviewer']

export const INTERVIEW_TYPES = ['Phone', 'Technical', 'System design', 'Behavioral', 'Onsite', 'HR']

export const CHECKLIST_ITEMS = [
  { key: 'resumeTailored', label: 'Resume tailored' },
  { key: 'coverLetterSent', label: 'Cover letter sent' },
  { key: 'referralRequested', label: 'Referral requested' },
  { key: 'followUpSent', label: 'Follow-up sent' },
  { key: 'thankYouSent', label: 'Thank-you sent' }
]

export const DEFAULT_TEMPLATES = [
  {
    id: 'tpl-followup',
    name: 'Follow-up email',
    body: 'Hi {contact},\n\nI applied for the {role} role at {company} and wanted to follow up on my application. I remain very interested and would be glad to share anything else that helps your review.\n\nBest regards,'
  },
  {
    id: 'tpl-thankyou',
    name: 'Thank-you note',
    body: 'Hi {contact},\n\nThank you for the conversation about the {role} role at {company}. I enjoyed learning about the team, and the discussion reinforced my interest.\n\nBest regards,'
  },
  {
    id: 'tpl-referral',
    name: 'Referral request',
    body: 'Hi {contact},\n\nI am applying for the {role} role at {company}. If you are comfortable referring me, I would be grateful — I can send a short summary of my fit for the role.\n\nThanks either way,'
  },
  {
    id: 'tpl-withdrawal',
    name: 'Withdrawal',
    body: 'Hi {contact},\n\nThank you for considering me for the {role} role at {company}. I have decided to withdraw my application at this time, and I appreciate the time your team spent with me.\n\nBest regards,'
  },
  {
    id: 'tpl-offer-accept',
    name: 'Offer acceptance',
    body: 'Hi {contact},\n\nThank you for the offer for the {role} role at {company}. I am delighted to accept. Please let me know the next steps for paperwork and onboarding.\n\nBest regards,'
  },
  {
    id: 'tpl-offer-decline',
    name: 'Offer decline',
    body: 'Hi {contact},\n\nThank you for the offer for the {role} role at {company}. After careful consideration I have decided to decline. I appreciate the opportunity and hope to stay in touch.\n\nBest regards,'
  }
]

export const DEFAULT_OFFER_CRITERIA = [
  { key: 'compensation', label: 'Compensation', weight: 30 },
  { key: 'growth', label: 'Growth', weight: 25 },
  { key: 'flexibility', label: 'Flexibility', weight: 20 },
  { key: 'team', label: 'Team', weight: 15 },
  { key: 'stability', label: 'Stability', weight: 10 }
]

const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 }

export function splitLocations(raw) {
  if (typeof raw !== 'string') return []
  const seen = new Set()
  const out = []
  for (const part of raw.split(/[,;/]/)) {
    const trimmed = part.trim()
    if (!trimmed) continue
    const key = trimmed.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(trimmed)
  }
  return out
}

export function hasRemote(locations, workMode) {
  if (workMode === 'Remote') return true
  return locations.some((loc) => loc.toLowerCase().includes('remote'))
}

let dbPromise = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, _newVersion, tx) {
        if (oldVersion < 1) {
          const jobs = db.createObjectStore('jobs', { keyPath: 'id' })
          jobs.createIndex('status', 'status')
          jobs.createIndex('dateSaved', 'dateSaved')
          db.createObjectStore('meta', { keyPath: 'key' })
        }
        if (oldVersion < 2) {
          const history = db.createObjectStore('history', { keyPath: 'id' })
          history.createIndex('jobId', 'jobId')
          history.createIndex('timestamp', 'timestamp')
          if (!tx.objectStore('jobs').indexNames.contains('source')) {
            tx.objectStore('jobs').createIndex('source', 'source')
          }
        }
        if (oldVersion < 3) {
          const contacts = db.createObjectStore('contacts', { keyPath: 'id' })
          contacts.createIndex('jobId', 'jobId')

          const interviews = db.createObjectStore('interviews', { keyPath: 'id' })
          interviews.createIndex('jobId', 'jobId')
          interviews.createIndex('datetime', 'datetime')

          db.createObjectStore('templates', { keyPath: 'id' })
          db.createObjectStore('settings', { keyPath: 'key' })
        }
        if (oldVersion < 4) {
          const resumes = db.createObjectStore('resumes', { keyPath: 'id' })
          resumes.createIndex('name', 'name')
        }
      },
      blocked() {
        console.warn('IndexedDB upgrade blocked by another open tab.')
      }
    })
  }
  return dbPromise
}

export async function getAllJobs() {
  const db = await getDB()
  return db.getAll('jobs')
}

export async function getJob(id) {
  const db = await getDB()
  return db.get('jobs', id)
}

export async function saveJob(job) {
  const db = await getDB()
  const record = {
    ...job,
    locations: splitLocations(job.location),
    updatedAt: new Date().toISOString()
  }
  await db.put('jobs', record)
  return record
}

export async function deleteJob(id) {
  const db = await getDB()
  const tx = db.transaction(['jobs', 'history'], 'readwrite')
  await tx.objectStore('jobs').delete(id)
  const historyIndex = tx.objectStore('history').index('jobId')
  for await (const cursor of historyIndex.iterate(id)) {
    await cursor.delete()
  }
  await tx.done
  await deleteChildRecordsFor(id)
}

export async function logStatusChange({ jobId, from, to, timestamp }) {
  const db = await getDB()
  await db.add('history', {
    id: crypto.randomUUID(),
    jobId,
    from,
    to,
    timestamp: timestamp || new Date().toISOString()
  })
}

export async function getHistory(jobId) {
  const db = await getDB()
  const rows = await db.getAllFromIndex('history', 'jobId', jobId)
  return rows.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
}

export async function getAllHistory() {
  const db = await getDB()
  return db.getAll('history')
}

export async function deleteHistoryFor(jobId) {
  const db = await getDB()
  const tx = db.transaction('history', 'readwrite')
  const index = tx.store.index('jobId')
  for await (const cursor of index.iterate(jobId)) {
    await cursor.delete()
  }
  await tx.done
}

export async function getContacts(jobId) {
  const db = await getDB()
  const rows = await db.getAllFromIndex('contacts', 'jobId', jobId)
  return rows.sort((a, b) => (b.lastContacted || '').localeCompare(a.lastContacted || ''))
}

export async function getAllContacts() {
  const db = await getDB()
  return db.getAll('contacts')
}

export async function saveContact(contact) {
  const db = await getDB()
  const record = { ...contact, id: contact.id || crypto.randomUUID() }
  await db.put('contacts', record)
  return record
}

export async function deleteContact(id) {
  const db = await getDB()
  await db.delete('contacts', id)
}

export async function getInterviews(jobId) {
  const db = await getDB()
  const rows = await db.getAllFromIndex('interviews', 'jobId', jobId)
  return rows.sort((a, b) => (b.datetime || '').localeCompare(a.datetime || ''))
}

export async function getAllInterviews() {
  const db = await getDB()
  return db.getAll('interviews')
}

export async function saveInterview(interview) {
  const db = await getDB()
  const record = { ...interview, id: interview.id || crypto.randomUUID() }
  await db.put('interviews', record)
  return record
}

export async function deleteInterview(id) {
  const db = await getDB()
  await db.delete('interviews', id)
}

export async function deleteChildRecordsFor(jobId) {
  const db = await getDB()
  const tx = db.transaction(['contacts', 'interviews'], 'readwrite')
  for (const store of ['contacts', 'interviews']) {
    const index = tx.objectStore(store).index('jobId')
    for await (const cursor of index.iterate(jobId)) {
      await cursor.delete()
    }
  }
  await tx.done
}

export async function getTemplates() {
  const db = await getDB()
  const rows = await db.getAll('templates')
  if (!rows.length) return DEFAULT_TEMPLATES
  return rows.sort((a, b) => a.name.localeCompare(b.name))
}

export async function saveTemplate(template) {
  const db = await getDB()
  const record = { ...template, id: template.id || crypto.randomUUID() }
  await db.put('templates', record)
  return record
}

export async function deleteTemplate(id) {
  const db = await getDB()
  await db.delete('templates', id)
}

export async function seedTemplates() {
  const db = await getDB()
  const existing = await db.getAll('templates')
  if (existing.length) return existing
  const tx = db.transaction('templates', 'readwrite')
  for (const tpl of DEFAULT_TEMPLATES) await tx.store.put(tpl)
  await tx.done
  return DEFAULT_TEMPLATES
}

export async function getSetting(key, fallback = null) {
  const db = await getDB()
  const row = await db.get('settings', key)
  return row ? row.value : fallback
}

export async function setSetting(key, value) {
  const db = await getDB()
  await db.put('settings', { key, value })
}

export async function getResumes() {
  const db = await getDB()
  const rows = await db.getAll('resumes')
  return rows
    .map((r) => ({ id: r.id, name: r.name, size: r.blob?.size || 0, addedAt: r.addedAt }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function saveResume({ id, name, blob }) {
  const db = await getDB()
  const record = { id: id || crypto.randomUUID(), name, blob, addedAt: new Date().toISOString() }
  await db.put('resumes', record)
  return { id: record.id, name: record.name, size: blob?.size || 0, addedAt: record.addedAt }
}

export async function getResumeBlob(id) {
  const db = await getDB()
  const row = await db.get('resumes', id)
  return row || null
}

export async function deleteResume(id) {
  const db = await getDB()
  await db.delete('resumes', id)
}

export async function exportEverything() {
  const db = await getDB()
  const [jobs, history, contacts, interviews, templates, settings, resumes] = await Promise.all([
    db.getAll('jobs'),
    db.getAll('history'),
    db.getAll('contacts'),
    db.getAll('interviews'),
    db.getAll('templates'),
    db.getAll('settings'),
    db.getAll('resumes')
  ])
  return {
    app: 'job-tracker-v2',
    schemaVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    jobs,
    history,
    contacts,
    interviews,
    templates,
    settings,
    resumes: await Promise.all(
      resumes.map(async (r) => ({
        id: r.id,
        name: r.name,
        addedAt: r.addedAt,
        dataUrl: r.blob ? await blobToDataUrl(r.blob) : null
      }))
    )
  }
}

function blobToDataUrl(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result)
    reader.onerror = () => resolve(null)
    reader.readAsDataURL(blob)
  })
}

export function dataUrlToBlob(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return null
  const [meta, base64] = dataUrl.split(',')
  const mime = /data:([^;]+)/.exec(meta)?.[1] || 'application/pdf'
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}

export async function importEverything(parsed, mode) {
  const db = await getDB()
  const stores = ['jobs', 'history', 'contacts', 'interviews', 'templates', 'resumes']
  const tx = db.transaction(stores, 'readwrite')

  if (mode === 'replace') {
    for (const store of stores) await tx.objectStore(store).clear()
  }

  for (const job of parsed.jobs || []) await tx.objectStore('jobs').put(job)
  for (const row of parsed.history || []) await tx.objectStore('history').put(row)
  for (const row of parsed.contacts || []) await tx.objectStore('contacts').put(row)
  for (const row of parsed.interviews || []) await tx.objectStore('interviews').put(row)
  for (const row of parsed.templates || []) await tx.objectStore('templates').put(row)
  for (const r of parsed.resumes || []) {
    const blob = r.dataUrl ? dataUrlToBlob(r.dataUrl) : null
    if (blob) {
      await tx.objectStore('resumes').put({ id: r.id, name: r.name, addedAt: r.addedAt, blob })
    }
  }

  await tx.done
}

export async function replaceAllJobs(jobs) {
  const db = await getDB()
  const tx = db.transaction(['jobs', 'history'], 'readwrite')
  await tx.objectStore('jobs').clear()
  await tx.objectStore('history').clear()
  for (const job of jobs) await tx.objectStore('jobs').put(job)
  await tx.done
}

export async function mergeJobs(jobs) {
  const db = await getDB()
  const tx = db.transaction('jobs', 'readwrite')
  for (const job of jobs) await tx.objectStore('jobs').put(job)
  await tx.done
}

export async function getMeta(key) {
  const db = await getDB()
  const row = await db.get('meta', key)
  return row?.value
}

export async function setMeta(key, value) {
  const db = await getDB()
  await db.put('meta', { key, value })
}

export function normalizeImportedJob(raw) {
  if (!raw || typeof raw !== 'object') return null
  if (typeof raw.company !== 'string' || !raw.company.trim()) return null
  if (typeof raw.role !== 'string' || !raw.role.trim()) return null
  const status = STAGES.includes(raw.status) ? raw.status : 'Wishlist'
  const location = typeof raw.location === 'string' ? raw.location.slice(0, 300) : ''
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : crypto.randomUUID(),
    company: raw.company.trim(),
    role: raw.role.trim(),
    url: typeof raw.url === 'string' ? raw.url : '',
    source: SOURCES.includes(raw.source) ? raw.source : 'Other',
    location,
    locations: splitLocations(location),
    workMode: WORK_MODES.includes(raw.workMode) ? raw.workMode : 'Not specified',
    salary: typeof raw.salary === 'string' ? raw.salary : '',
    currency: CURRENCIES.includes(raw.currency) ? raw.currency : '₹',
    resume: typeof raw.resume === 'string' ? raw.resume : '',
    dateSaved: raw.dateSaved || new Date().toISOString(),
    dateApplied: raw.dateApplied || '',
    description: typeof raw.description === 'string' ? raw.description : '',
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    priority: PRIORITIES.includes(raw.priority) ? raw.priority : 'Medium',
    fitScore: Number.isInteger(raw.fitScore) && raw.fitScore >= 1 && raw.fitScore <= 5 ? raw.fitScore : 0,
    status,
    outcome: OUTCOMES.includes(raw.outcome) ? raw.outcome : '',
    stageEnteredAt: raw.stageEnteredAt || raw.dateSaved || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    archived: Boolean(raw.archived),
    archivedAt: typeof raw.archivedAt === 'string' ? raw.archivedAt : '',
    nextAction: typeof raw.nextAction === 'string' ? raw.nextAction : '',
    nextActionDue: typeof raw.nextActionDue === 'string' ? raw.nextActionDue : '',
    completedActions: Array.isArray(raw.completedActions)
      ? raw.completedActions
          .filter((a) => a && typeof a.text === 'string' && a.text.trim())
          .map((a) => ({
            text: a.text,
            due: typeof a.due === 'string' ? a.due : '',
            completedAt: typeof a.completedAt === 'string' ? a.completedAt : new Date().toISOString()
          }))
      : [],
    checklist:
      raw.checklist && typeof raw.checklist === 'object'
        ? Object.fromEntries(CHECKLIST_ITEMS.map((i) => [i.key, Boolean(raw.checklist[i.key])]))
        : {},
    offer:
      raw.offer && typeof raw.offer === 'object'
        ? {
            base: typeof raw.offer.base === 'string' ? raw.offer.base : '',
            bonus: typeof raw.offer.bonus === 'string' ? raw.offer.bonus : '',
            equity: typeof raw.offer.equity === 'string' ? raw.offer.equity : '',
            benefits: typeof raw.offer.benefits === 'string' ? raw.offer.benefits : '',
            joiningDate: typeof raw.offer.joiningDate === 'string' ? raw.offer.joiningDate : '',
            decisionDeadline:
              typeof raw.offer.decisionDeadline === 'string' ? raw.offer.decisionDeadline : '',
            inWriting: Boolean(raw.offer.inWriting),
            negotiationNotes:
              typeof raw.offer.negotiationNotes === 'string' ? raw.offer.negotiationNotes : '',
            scores:
              raw.offer.scores && typeof raw.offer.scores === 'object' ? { ...raw.offer.scores } : {}
          }
        : null,
    rejection: raw.rejection && typeof raw.rejection === 'object'
      ? {
          stageReached: typeof raw.rejection.stageReached === 'string' ? raw.rejection.stageReached : '',
          feedback: typeof raw.rejection.feedback === 'string' ? raw.rejection.feedback : '',
          lesson: typeof raw.rejection.lesson === 'string' ? raw.rejection.lesson : '',
          asked: Boolean(raw.rejection.asked)
        }
      : null
  }
}

export function compareBy(sort) {
  return (a, b) => {
    switch (sort) {
      case 'oldest':
        return a.dateSaved.localeCompare(b.dateSaved)
      case 'priority':
        return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
          b.dateSaved.localeCompare(a.dateSaved)
      case 'fit':
        return (b.fitScore || 0) - (a.fitScore || 0) ||
          b.dateSaved.localeCompare(a.dateSaved)
      default:
        return b.dateSaved.localeCompare(a.dateSaved)
    }
  }
}
