import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners
} from '@dnd-kit/core'
import AppStrip from './components/AppStrip.jsx'
import Workbench, { WorkbenchDnd } from './components/Workbench.jsx'
import Focus from './components/Focus.jsx'
import Applications from './components/Applications.jsx'
import Column from './components/Column.jsx'
import JobForm from './components/JobForm.jsx'
import ImportDialog from './components/ImportDialog.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import Toasts from './components/Toasts.jsx'
import JobDetail from './components/JobDetail.jsx'
import OfferComparison from './components/OfferComparison.jsx'
import Dashboard from './components/Dashboard.jsx'
import NotificationsPanel from './components/NotificationsPanel.jsx'
import ResumeManager from './components/ResumeManager.jsx'
import TrashView from './components/TrashView.jsx'
import WeeklyReview from './components/WeeklyReview.jsx'
import { useJobs } from './hooks/useJobs.js'
import { useTheme, useToast, usePersistentStorage } from './hooks/usePreferences.js'
import { STAGES, OUTCOMES, compareBy, hasRemote, seedTemplates } from './db/index.js'
import {
  getAllContacts,
  getContacts,
  saveContact,
  deleteContact,
  getInterviews,
  getAllInterviews,
  saveInterview,
  deleteInterview,
  getTemplates,
  getHistory,
  getAllHistory,
  getSetting,
  setSetting,
  getResumes
} from './db/index.js'
import { reminderBuckets } from './utils/reminders.js'
import { weeklyReviewData } from './utils/analytics.js'
import { overviewStats, weeklyMomentum, copilotSuggestions } from './utils/overview.js'
import { sampleJobs } from './utils/sampleData.js'
import { daysBetween } from './utils/dates.js'

const EMPTY_FILTERS = {
  source: 'all',
  priority: 'all',
  resume: 'all',
  workMode: 'all',
  location: 'all',
  remoteOnly: false
}

function matchesQuery(job, q) {
  if (!q) return true
  const needle = q.toLowerCase()
  return (
    job.company.toLowerCase().includes(needle) ||
    job.role.toLowerCase().includes(needle) ||
    (job.location || '').toLowerCase().includes(needle) ||
    (job.notes || '').toLowerCase().includes(needle)
  )
}

function matchesFilters(job, f) {
  if (f.source !== 'all' && job.source !== f.source) return false
  if (f.priority !== 'all' && job.priority !== f.priority) return false
  if (f.resume !== 'all' && job.resume !== f.resume) return false
  if (f.workMode !== 'all' && job.workMode !== f.workMode) return false
  if (f.remoteOnly && !hasRemote(job.locations || [], job.workMode)) return false
  if (f.location && f.location !== 'all') {
    const needle = f.location.toLowerCase()
    if (!(job.location || '').toLowerCase().includes(needle)) return false
  }
  return true
}

export default function App() {
  const { jobs, loading, savedAt, error, upsertJob, moveJob, removeJob, exportData, importFullBackup, lastBackupAt } = useJobs()
  const { theme, toggle } = useTheme()
  const { toasts, push, dismiss } = useToast()
  const storage = usePersistentStorage()

  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [sorts, setSorts] = useState(() => Object.fromEntries(STAGES.map((s) => [s, 'newest'])))
  const [closedCollapsed, setClosedCollapsed] = useState(false)
  const [formState, setFormState] = useState({ open: false, job: null, status: 'Wishlist' })
  const [importOpen, setImportOpen] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [activeId, setActiveId] = useState(null)
  const [pendingOutcome, setPendingOutcome] = useState(null)
  const [backupNag, setBackupNag] = useState(false)
  const [detailId, setDetailId] = useState(null)
  const [contactRows, setContactRows] = useState([])
  const [interviewRows, setInterviewRows] = useState([])
  const [templates, setTemplates] = useState([])
  const [historyRows, setHistoryRows] = useState([])
  const [offersOpen, setOffersOpen] = useState(false)
  const [ghostPrompt, setGhostPrompt] = useState(null)
  const [rejectionPrompt, setRejectionPrompt] = useState(null)
  const [suppressed, setSuppressed] = useState([])
  const [view, setView] = useState('overview')
  const [allHistory, setAllHistory] = useState([])
  const [selected, setSelected] = useState([])
  const [resumes, setResumes] = useState([])
  const [resumeOpen, setResumeOpen] = useState(false)
  const [trashOpen, setTrashOpen] = useState(false)
  const [weeklyOpen, setWeeklyOpen] = useState(false)
  const [weeklyData, setWeeklyData] = useState(null)
  const [bulkStatus, setBulkStatus] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)
  const [readNotifs, setReadNotifs] = useState([])
  const [userName, setUserName] = useState('Vanshdeep')
  const [activeStage, setActiveStage] = useState('all')
  const [toolsOpen, setToolsOpen] = useState(false)
  const [lastCompleted, setLastCompleted] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  )

  useEffect(() => {
    seedTemplates().then(setTemplates).catch(() => {})
    getAllContacts().then(setContactRows).catch(() => {})
    getAllInterviews().then(setInterviewRows).catch(() => {})
    getResumes().then(setResumes).catch(() => {})
    getAllHistory().then(setAllHistory).catch(() => {})
    getSetting('userName', '').then((n) => { if (n) setUserName(n) }).catch(() => {})
  }, [])

  useEffect(() => {
    if (!jobs.length) return
    getAllHistory().then(setAllHistory).catch(() => {})
  }, [jobs])

  useEffect(() => {
    if (loading) return
    let cancelled = false
    ;(async () => {
      const last = await getSetting('lastWeeklyReviewAt', '')
      const today = new Date()
      if (cancelled) return
      const isMonday = today.getDay() === 1
      if (!isMonday) return
      if (last) {
        const days = Math.floor((today - new Date(last)) / 86_400_000)
        if (days < 7) return
      }
      const history = await getAllHistory()
      if (cancelled) return
      setWeeklyData(weeklyReviewData(jobs, history))
      setWeeklyOpen(true)
    })().catch(() => {})
    return () => {
      cancelled = true
    }
  }, [loading, jobs])

  useEffect(() => {
    if (!detailId) {
      setHistoryRows([])
      return
    }
    getHistory(detailId).then(setHistoryRows).catch(() => {})
  }, [detailId, jobs])

  const detailJob = detailId ? jobs.find((j) => j.id === detailId) : null

  const detailContacts = useMemo(
    () => contactRows.filter((c) => c.jobId === detailId),
    [contactRows, detailId]
  )

  const interviewsByJob = useMemo(() => {
    const map = {}
    interviewRows.forEach((iv) => {
      ;(map[iv.jobId] ||= []).push(iv)
    })
    return map
  }, [interviewRows])

  const buckets = useMemo(() => {
    const raw = reminderBuckets(jobs, interviewsByJob)
    return { ...raw, suggestions: raw.suggestions.filter((s) => !suppressed.includes(s.job.id)) }
  }, [jobs, interviewsByJob, suppressed])

  const offerJobs = useMemo(() => jobs.filter((j) => j.status === 'Offer'), [jobs])

  const knownContactNames = useMemo(
    () => [...new Set(contactRows.map((c) => c.name))].sort(),
    [contactRows]
  )

  useEffect(() => {
    if (!detailId) return
    getInterviews(detailId)
      .then((rows) => {
        setInterviewRows((current) => {
          const others = current.filter((iv) => iv.jobId !== detailId)
          return [...others, ...rows]
        })
      })
      .catch(() => {})
  }, [detailId, jobs])

  useEffect(() => {
    const s = buckets.suggestions.find((x) => x.suggestsOutcome)
    if (s) setGhostPrompt(s)
  }, [buckets.suggestions])

  useEffect(() => {
    if (error) push(error, 'error')
  }, [error, push])

  useEffect(() => {
    if (storage.checked && !storage.persisted) {
      push('Browser did not grant persistent storage — export a backup regularly.', 'error')
    }
  }, [storage, push])

  useEffect(() => {
    let cancelled = false
    lastBackupAt()
      .then((iso) => {
        if (cancelled) return
        const days = daysBetween(iso)
        if (!iso || days == null || days >= 14) setBackupNag(true)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [lastBackupAt, jobs.length])

  const knownLocations = useMemo(() => {
    const set = new Set()
    jobs.forEach((j) => (j.locations || []).forEach((l) => set.add(l)))
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [jobs])

  const knownResumes = useMemo(() => {
    const set = new Set()
    jobs.forEach((j) => {
      if (j.resume) set.add(j.resume)
    })
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [jobs])

  const visible = useMemo(
    () => jobs.filter((j) => !j.archived && matchesQuery(j, query) && matchesFilters(j, filters)),
    [jobs, query, filters]
  )

  const archivedJobs = useMemo(() => jobs.filter((j) => j.archived), [jobs])

  const activeJobs = useMemo(() => jobs.filter((j) => !j.archived), [jobs])

  const stats = useMemo(() => overviewStats(activeJobs, interviewRows), [activeJobs, interviewRows])

  const momentum = useMemo(() => weeklyMomentum(activeJobs, allHistory), [activeJobs, allHistory])

  const suggestions = useMemo(() => copilotSuggestions(activeJobs, stats), [activeJobs, stats])

  const notifications = useMemo(() => {
    const out = []
    const now = new Date()
    for (const job of activeJobs) {
      if (job.nextActionDue && new Date(job.nextActionDue) < now && job.status !== 'Closed') {
        out.push({
          id: `due-${job.id}`,
          title: job.nextAction || `Follow up with ${job.company}`,
          detail: `Overdue · ${job.company}`,
          jobId: job.id
        })
      }
    }
    for (const iv of stats.upcomingInterviews.slice(0, 3)) {
      out.push({
        id: `iv-${iv.id}`,
        title: `${iv.type} interview coming up`,
        detail: new Date(iv.datetime).toLocaleString(),
        jobId: iv.jobId
      })
    }
    for (const job of activeJobs) {
      const quiet = daysBetween(job.stageEnteredAt || job.dateSaved) ?? 0
      if (quiet >= 14 && job.status !== 'Wishlist' && job.status !== 'Closed') {
        out.push({ id: `stale-${job.id}`, title: `${job.company} has gone quiet`, detail: `${quiet} days without movement`, jobId: job.id })
      }
    }
    return out.map((n) => ({ ...n, read: readNotifs.includes(n.id) }))
  }, [activeJobs, stats.upcomingInterviews, readNotifs])

  const byStage = useMemo(() => {
    const map = Object.fromEntries(STAGES.map((s) => [s, []]))
    visible.forEach((job) => {
      if (map[job.status]) map[job.status].push(job)
    })
    STAGES.forEach((s) => map[s].sort(compareBy(sorts[s])))
    return map
  }, [visible, sorts])

  const openAdd = useCallback((status = 'Wishlist') => {
    setFormState({ open: true, job: null, status })
  }, [])

  const openEdit = useCallback((id) => {
    const job = jobs.find((j) => j.id === id)
    if (job) setFormState({ open: true, job, status: job.status })
  }, [jobs])

  const openDetail = useCallback((id) => {
    setDetailId(id)
  }, [])

  const openFocus = useCallback(() => {
    setView('overview')
  }, [])

  const handleSave = useCallback(
    async (draft) => {
      try {
        await upsertJob(draft)
        push('Job saved', 'success')
      } catch (err) {
        console.error(err)
        push('Could not save to the database', 'error')
      }
    },
    [upsertJob, push]
  )

  const requestDelete = useCallback((job) => {
    setConfirm({
      title: 'Delete job?',
      message: `“${job.company} — ${job.role}” will be permanently deleted, along with its stage history.`,
      confirmLabel: 'Delete',
      onConfirm: async () => {
        setConfirm(null)
        try {
          await removeJob(job.id)
          setFormState((s) => ({ ...s, open: false }))
          push('Job deleted', 'success')
        } catch (err) {
          console.error(err)
          push('Could not delete the job', 'error')
        }
      }
    })
  }, [removeJob, push])

  const applyStatusChange = useCallback(
    async (job, status, outcome, extra = {}) => {
      try {
        await upsertJob({
          ...job,
          ...extra,
          status,
          outcome: status === 'Closed' ? outcome || job.outcome || '' : '',
          statusAtClose: status === 'Closed' ? job.status : undefined,
          stageEnteredAt: new Date().toISOString(),
          dateApplied: job.dateApplied || (status !== 'Wishlist' ? new Date().toISOString() : '')
        })
        push(`Moved to ${status}`, 'success')
      } catch (err) {
        console.error(err)
        push('Could not update the job', 'error')
      }
    },
    [upsertJob, push]
  )

  const handleSaveContact = useCallback(
    async (contact) => {
      try {
        await saveContact(contact)
        const rows = await getAllContacts()
        setContactRows(rows)
        push('Contact saved', 'success')
      } catch (err) {
        console.error(err)
        push('Could not save the contact', 'error')
      }
    },
    [push]
  )

  const handleDeleteContact = useCallback(
    async (id) => {
      try {
        await deleteContact(id)
        setContactRows((rows) => rows.filter((c) => c.id !== id))
      } catch (err) {
        console.error(err)
        push('Could not remove the contact', 'error')
      }
    },
    [push]
  )

  const handleSaveInterview = useCallback(
    async (interview) => {
      try {
        await saveInterview(interview)
        setInterviewRows((rows) => {
          const exists = rows.some((r) => r.id === interview.id)
          return exists ? rows.map((r) => (r.id === interview.id ? interview : r)) : [...rows, interview]
        })
        push('Interview saved', 'success')
      } catch (err) {
        console.error(err)
        push('Could not save the interview', 'error')
      }
    },
    [push]
  )

  const handleDeleteInterview = useCallback(
    async (id) => {
      try {
        await deleteInterview(id)
        setInterviewRows((rows) => rows.filter((r) => r.id !== id))
      } catch (err) {
        console.error(err)
        push('Could not delete the interview', 'error')
      }
    },
    [push]
  )

  const handleSuggestion = useCallback(
    (s) => {
      if (s.action === 'insights') {
        setView('dashboard')
        return
      }
      setView('board')
      if (s.action === 'overdue') {
        setActiveStage('all')
        const target = jobs.find((j) => j.nextActionDue && new Date(j.nextActionDue) < new Date())
        if (target) setDetailId(target.id)
        return
      }
      if (s.jobId) setDetailId(s.jobId)
    },
    [jobs]
  )

  const handleCompleteReminder = useCallback(
    async (job) => {
      const text = job.nextAction?.trim()
      if (!text) return
      const entry = { text, due: job.nextActionDue || '', completedAt: new Date().toISOString() }
      await handleSave({
        ...job,
        nextAction: '',
        nextActionDue: '',
        completedActions: [...(job.completedActions || []), entry]
      })
      setLastCompleted({ jobId: job.id, entry })
      push('Action logged. Undo in the toast.', 'success')
    },
    [handleSave, push]
  )

  const handleUndoComplete = useCallback(async () => {
    if (!lastCompleted) return
    const job = jobs.find((j) => j.id === lastCompleted.jobId)
    if (!job) return
    const { entry } = lastCompleted
    await handleSave({
      ...job,
      nextAction: entry.text,
      nextActionDue: entry.due,
      completedActions: (job.completedActions || []).filter((a) => a.completedAt !== entry.completedAt)
    })
    setLastCompleted(null)
    push('Completion undone', 'success')
  }, [lastCompleted, jobs, handleSave, push])

  const handleAcceptSuggestion = useCallback(
    async (job, text, due) => {
      await handleSave({ ...job, nextAction: text, nextActionDue: due })
    },
    [handleSave]
  )

  const handleDismissSuggestion = useCallback((job) => {
    setGhostPrompt((g) => (g?.job.id === job.id ? null : g))
    setSuppressed((s) => [...s, job.id])
  }, [])

  const toggleSelect = useCallback((id) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  }, [])

  const bulkMove = useCallback(
    async (status) => {
      if (!status || !selected.length) return
      const targets = jobs.filter((j) => selected.includes(j.id))
      for (const job of targets) {
        if (job.status === status) continue
        if (status === 'Closed' && !job.outcome) continue
        await upsertJob({
          ...job,
          status,
          outcome: status === 'Closed' ? job.outcome : '',
          stageEnteredAt: new Date().toISOString()
        })
      }
      push(`Moved ${targets.length} job${targets.length === 1 ? '' : 's'} to ${status}`, 'success')
      setSelected([])
      setBulkStatus('')
    },
    [jobs, selected, upsertJob, push]
  )

  const bulkArchive = useCallback(async () => {
    if (!selected.length) return
    const now = new Date().toISOString()
    for (const job of jobs.filter((j) => selected.includes(j.id))) {
      await upsertJob({ ...job, archived: true, archivedAt: now })
    }
    push(`Archived ${selected.length} job${selected.length === 1 ? '' : 's'}`, 'success')
    setSelected([])
  }, [jobs, selected, upsertJob, push])

  const restoreJob = useCallback(
    async (job) => {
      await upsertJob({ ...job, archived: false, archivedAt: '' })
      push(`${job.company} restored`, 'success')
    },
    [upsertJob, push]
  )

  const loadSample = useCallback(async () => {
    const samples = sampleJobs()
    for (const job of samples) await upsertJob(job)
    push(`Loaded ${samples.length} sample jobs`, 'success')
  }, [upsertJob, push])

  function handleDragStart({ active }) {
    setActiveId(active.id)
  }

  function resolveStage(overId) {
    if (!overId) return null
    if (STAGES.includes(overId)) return overId
    if (overId.startsWith('kbd-')) return overId.slice(4)
    const job = jobs.find((j) => j.id === overId)
    return job?.status || null
  }

  function handleDragEnd({ active, over }) {
    setActiveId(null)
    if (!over) return
    const job = jobs.find((j) => j.id === active.id)
    const stage = resolveStage(over.id)
    if (!job || !stage || stage === job.status) return
    if (stage === 'Closed') {
      setPendingOutcome({ job, stage })
      return
    }
    applyStatusChange(job, stage)
  }

  const activeJob = activeId ? jobs.find((j) => j.id === activeId) : null

  function handleExport() {
    exportData()
      .then((payload) => {
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        const stamp = new Date().toISOString().slice(0, 10)
        a.href = url
        a.download = `job-tracker-backup-${stamp}.json`
        a.click()
        URL.revokeObjectURL(url)
        setBackupNag(false)
        push(`Exported ${payload.jobs.length} jobs`, 'success')
      })
      .catch((err) => {
        console.error(err)
        push('Export failed', 'error')
      })
  }

  async function handleImport(payload, mode) {
    const jobs0 = Array.isArray(payload) ? payload : payload.jobs || []
    const result = await importFullBackup(Array.isArray(payload) ? { jobs: payload } : payload, mode)
    await Promise.all([
      getAllContacts().then(setContactRows).catch(() => {}),
      getAllInterviews().then(setInterviewRows).catch(() => {}),
      getAllHistory().then(setAllHistory).catch(() => {}),
      getResumes().then(setResumes).catch(() => {})
    ])
    push(`Imported ${jobs0.length} jobs (${mode})`, 'success')
    return result
  }

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-plum-900/15 border-t-mint-500" />
          <p className="mt-3 font-display text-[13px] text-plum-900/50">Loading your workspace…</p>
        </div>
      </div>
    )
  }

  const empty = jobs.length === 0

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <AppStrip
        view={view}
        onViewChange={setView}
        savedAt={savedAt}
        theme={theme}
        onToggleTheme={toggle}
        notifications={notifications}
        onOpenNotifications={() => setNotifOpen(true)}
        name={userName}
        onRename={(n) => {
          setUserName(n)
          setSetting('userName', n)
        }}
        onAdd={() => openAdd('Wishlist')}
        onExport={handleExport}
        onImport={() => setImportOpen(true)}
        onOpenTrash={() => setTrashOpen(true)}
        archivedCount={archivedJobs.length}
        onOpenTools={() => setToolsOpen((t) => !t)}
        toolsOpen={toolsOpen}
        onOpenResumes={() => setResumeOpen(true)}
        onOpenWeekly={() => {
          setWeeklyData(weeklyReviewData(jobs, allHistory))
          setWeeklyOpen(true)
        }}
      />

        {backupNag ? (
          <div className="flex flex-wrap items-center gap-2 border-b border-amber-brand-400/30 bg-amber-brand-400/10 px-5 py-1.5 text-[11px] text-amber-brand-500">
            <span>No backup in 14 days. Your data lives only in this browser.</span>
            <button type="button" className="font-semibold underline" onClick={handleExport}>Export now</button>
            <button type="button" className="ml-auto underline" onClick={() => setBackupNag(false)}>Dismiss</button>
          </div>
        ) : null}

        <main className="scrollbar-thin flex min-h-0 flex-1 flex-col">
          {empty ? (
            <div className="mx-auto flex max-w-lg flex-col items-center justify-center py-20 text-center">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-plum-900 text-cream-50">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                  <rect x="3" y="7" width="18" height="13" rx="2.5" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </div>
              <h1 className="mt-4 font-display text-[1.7rem] font-semibold leading-tight tracking-[-0.02em]">
                Three steps to a <span className="serif-accent text-coral-500">calmer search</span>
              </h1>
              <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-plum-900/50">
                Capture each opportunity, move it through the pipeline as you apply, and stay on the next step so nothing goes quiet.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button type="button" className="btn-primary px-3.5 py-2 text-[12.5px]" onClick={() => openAdd('Wishlist')}>Add your first job</button>
                <button type="button" className="btn-ghost px-3.5 py-2 text-[12.5px]" onClick={loadSample}>Load demo workspace</button>
              </div>
              <button type="button" className="mt-3 text-[11px] text-plum-900/40 underline hover:text-plum-900/70" onClick={() => setImportOpen(true)}>
                or import an existing backup
              </button>
            </div>
          ) : view === 'overview' ? (
            <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-4">
              <Focus
                jobs={jobs}
                stats={stats}
                momentum={momentum}
                suggestions={suggestions}
                name={userName}
                onAdd={() => openAdd('Wishlist')}
                onViewChange={setView}
                onOpenJob={openDetail}
                onCompleteReminder={handleCompleteReminder}
                lastCompleted={lastCompleted}
                onUndoComplete={handleUndoComplete}
                onSuggestion={handleSuggestion}
              />
            </div>
          ) : view === 'applications' ? (
            <div className="mx-auto max-w-[1240px]">
              <Applications
                jobs={visible}
                query={query}
                onQueryChange={setQuery}
                filters={filters}
                onFiltersChange={setFilters}
                knownLocations={knownLocations}
                knownResumes={knownResumes}
                onOpen={openDetail}
                onDelete={requestDelete}
                onAdd={() => openAdd('Wishlist')}
                onMoveStatus={(job, status) => applyStatusChange(job, status)}
                totalCount={activeJobs.length}
                onViewChange={setView}
              />
            </div>
          ) : view === 'dashboard' ? (
            <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <Dashboard jobs={activeJobs} history={allHistory} onOpen={openDetail} />
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              {selected.length ? (
                <div className="flex flex-wrap items-center gap-2 border-b border-lilac-500/25 bg-lilac-300/15 px-3 py-1.5 text-[11px] text-lilac-500 dark:bg-lilac-500/10">
                  <span className="font-semibold">{selected.length} selected</span>
                  <label className="flex items-center gap-1.5">
                    Move to
                    <select
                      aria-label="Bulk move to stage"
                      className="rounded-lg border border-lilac-500/30 bg-white px-1.5 py-0.5 text-[11px] dark:bg-plum-900"
                      value={bulkStatus}
                      onChange={(e) => {
                        setBulkStatus(e.target.value)
                        bulkMove(e.target.value)
                      }}
                    >
                      <option value="">Choose…</option>
                      {STAGES.filter((s) => s !== 'Closed').map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <button type="button" className="font-semibold underline" onClick={bulkArchive}>Archive</button>
                  <button type="button" className="underline" onClick={() => setSelected([])}>Clear</button>
                </div>
              ) : null}

              <WorkbenchDnd
                sensors={sensors}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragCancel={() => setActiveId(null)}
                activeJob={activeJob}
              >
                <Workbench
                  jobs={visible}
                  activeStage={activeStage}
                  onStageChange={setActiveStage}
                  sorts={sorts}
                  onSortChange={(stage, value) => setSorts((s) => ({ ...s, [stage]: value }))}
                  selected={selected}
                  onToggleSelect={toggleSelect}
                  onOpenJob={openDetail}
                  onCloseInspector={() => setDetailId(null)}
                  inspectorJob={detailJob}
                  onDelete={requestDelete}
                  onAdd={openAdd}
                  onOpenFocus={openFocus}
                  inspectorProps={{
                    job: detailJob,
                    open: Boolean(detailJob),
                    onClose: () => setDetailId(null),
                    onOpenEdit: (id) => {
                      setDetailId(null)
                      openEdit(id)
                    },
                    onSaveJob: handleSave,
                    history: historyRows,
                    contacts: detailContacts,
                    interviews: interviewsByJob[detailId] || [],
                    templates,
                    knownContacts: knownContactNames,
                    onSaveContact: handleSaveContact,
                    onDeleteContact: handleDeleteContact,
                    onSaveInterview: handleSaveInterview,
                    onDeleteInterview: handleDeleteInterview,
                    onPushToast: push,
                    onAskRejection: (job) => setRejectionPrompt(job)
                  }}
                />
              </WorkbenchDnd>
            </div>
          )}
        </main>

      <NotificationsPanel
        open={notifOpen}
        notifications={notifications}
        onClose={() => setNotifOpen(false)}
        onMarkRead={(id) => setReadNotifs((r) => [...r, id])}
        onOpenJob={(id) => {
          setNotifOpen(false)
          openDetail(id)
        }}
      />

      <JobForm
        open={formState.open}
        initialJob={formState.job}
        defaultStatus={formState.status}
        knownLocations={knownLocations}
        knownResumes={knownResumes}
        resumes={resumes}
        knownJobs={jobs}
        onClose={() => setFormState((s) => ({ ...s, open: false }))}
        onSave={handleSave}
        onDeleteRequest={requestDelete}
      />

      <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} onImport={handleImport} />

      <ResumeManager
        open={resumeOpen}
        onClose={() => {
          setResumeOpen(false)
          getResumes().then(setResumes).catch(() => {})
        }}
        onPushToast={push}
      />

      <TrashView
        open={trashOpen}
        archived={archivedJobs}
        onClose={() => setTrashOpen(false)}
        onRestore={restoreJob}
        onDeleteForever={(job) => requestDelete(job)}
      />

      <WeeklyReview
        open={weeklyOpen}
        data={weeklyData}
        onClose={() => {
          setWeeklyOpen(false)
          setSetting('lastWeeklyReviewAt', new Date().toISOString())
        }}
        onOpenJob={(id) => {
          setWeeklyOpen(false)
          openDetail(id)
        }}
      />

      <OfferComparison
        open={offersOpen}
        offers={offerJobs.slice(0, 4)}
        onClose={() => setOffersOpen(false)}
        onSaveJob={handleSave}
      />

      {ghostPrompt ? (
        <div className="fixed bottom-4 left-4 z-50 w-full max-w-xs">
          <div className="card-surface p-3">
            <h3 className="text-xs font-semibold">Mark this application as Ghosted?</h3>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {ghostPrompt.job.company} — {ghostPrompt.job.role} has been silent for 21 days. Nothing changes unless you confirm.
            </p>
            <div className="mt-2 flex gap-1.5">
              <button
                type="button"
                className="btn-primary px-2 py-1 text-[11px]"
                onClick={() => {
                  applyStatusChange(ghostPrompt.job, 'Closed', 'Ghosted')
                  setGhostPrompt(null)
                }}
              >
                Mark Ghosted
              </button>
              <button type="button" className="btn-ghost px-2 py-1 text-[11px]" onClick={() => handleDismissSuggestion(ghostPrompt.job)}>
                Keep open
              </button>
              <button type="button" className="ml-auto text-[11px] text-slate-500 underline" onClick={() => setGhostPrompt(null)}>
                Later
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {rejectionPrompt ? (
        <RejectionPrompt
          job={rejectionPrompt}
          onSave={async (patch) => {
            await handleSave({ ...rejectionPrompt, rejection: patch })
            setRejectionPrompt(null)
            push('Rejection notes saved', 'success')
          }}
          onSkip={() => setRejectionPrompt(null)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.title}
        message={confirm?.message}
        confirmLabel={confirm?.confirmLabel}
        onConfirm={() => confirm?.onConfirm()}
        onCancel={() => setConfirm(null)}
      />

      {pendingOutcome ? (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <button type="button" aria-label="Cancel" onClick={() => setPendingOutcome(null)} className="absolute inset-0 bg-slate-900/50" />
          <div role="dialog" aria-modal="true" aria-labelledby="outcome-title" className="card-surface relative w-full max-w-sm p-5">
            <h2 id="outcome-title" className="text-base font-semibold">Close this application</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {pendingOutcome.job.company} — {pendingOutcome.job.role}. Closed requires an outcome.
            </p>
            <div className="mt-4 space-y-1.5">
              {OUTCOMES.map((o) => (
                <button
                  key={o}
                  type="button"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-sm hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  onClick={() => {
                    const { job } = pendingOutcome
                    setPendingOutcome(null)
                    applyStatusChange(job, 'Closed', o)
                    if (o === 'Rejected') setRejectionPrompt(job)
                  }}
                >
                  {o}
                </button>
              ))}
            </div>
            <button type="button" className="btn-ghost mt-3 w-full" onClick={() => setPendingOutcome(null)}>Cancel</button>
          </div>
        </div>
      ) : null}

      <Toasts toasts={toasts} onDismiss={dismiss} />

      <Shortcuts onNew={() => openAdd('Wishlist')} />
    </div>
  )
}

function RejectionPrompt({ job, onSave, onSkip }) {
  const [stageReached, setStageReached] = useState('')
  const [feedback, setFeedback] = useState('')
  const [lesson, setLesson] = useState('')

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <button type="button" aria-label="Skip" onClick={onSkip} className="absolute inset-0 bg-slate-900/50" />
      <div role="dialog" aria-modal="true" aria-labelledby="rejection-title" className="card-surface relative w-full max-w-sm p-5">
        <h2 id="rejection-title" className="text-base font-semibold">Learn from this rejection</h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Optional — skip anytime. {job.company} · {job.role}
        </p>
        <div className="mt-3 space-y-2">
          <input className="field text-xs" placeholder="Stage reached (e.g. Technical round 2)" value={stageReached} onChange={(e) => setStageReached(e.target.value)} />
          <textarea className="field h-16 resize-y text-xs" placeholder="Feedback received" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
          <textarea className="field h-16 resize-y text-xs" placeholder="Lesson learned" value={lesson} onChange={(e) => setLesson(e.target.value)} />
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onSkip}>Skip</button>
          <button type="button" className="btn-primary" onClick={() => onSave({ stageReached, feedback, lesson, asked: true })}>
            Save notes
          </button>
        </div>
      </div>
    </div>
  )
}

function Shortcuts({ onNew }) {
  useEffect(() => {
    function onKey(e) {
      const tag = document.activeElement?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable
      if (typing) return
      if (e.key === 'n') {
        e.preventDefault()
        onNew()
      }
      if (e.key === '/') {
        e.preventDefault()
        document.getElementById('search')?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onNew])
  return null
}
