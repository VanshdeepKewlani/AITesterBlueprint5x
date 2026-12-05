import { useCallback, useEffect, useRef, useState } from 'react'
import {
  getAllJobs,
  saveJob,
  deleteJob,
  logStatusChange,
  replaceAllJobs,
  mergeJobs,
  getMeta,
  setMeta,
  exportEverything,
  importEverything
} from '../db/index.js'

export function useJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [savedAt, setSavedAt] = useState(null)
  const [error, setError] = useState('')
  const savedTimer = useRef(null)

  useEffect(() => {
    let cancelled = false
    getAllJobs()
      .then((rows) => {
        if (!cancelled) setJobs(rows)
      })
      .catch((err) => {
        console.error(err)
        if (!cancelled) setError('Could not load saved jobs.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => () => clearTimeout(savedTimer.current), [])

  const flashSaved = useCallback(() => {
    setSavedAt(Date.now())
    clearTimeout(savedTimer.current)
    savedTimer.current = setTimeout(() => setSavedAt(null), 2000)
  }, [])

  const upsertJob = useCallback(
    async (draft) => {
      const previous = jobs.find((j) => j.id === draft.id)
      const persisted = await saveJob(draft)
      setJobs((current) => {
        const exists = current.some((j) => j.id === persisted.id)
        return exists
          ? current.map((j) => (j.id === persisted.id ? persisted : j))
          : [...current, persisted]
      })
      if (previous && previous.status !== persisted.status) {
        await logStatusChange({
          jobId: persisted.id,
          from: previous.status,
          to: persisted.status,
          timestamp: persisted.stageEnteredAt
        })
      }
      flashSaved()
      return persisted
    },
    [jobs, flashSaved]
  )

  const moveJob = useCallback(
    async (id, status, outcome) => {
      const job = jobs.find((j) => j.id === id)
      if (!job || job.status === status) return
      const now = new Date().toISOString()
      const next = {
        ...job,
        status,
        outcome: status === 'Closed' ? outcome || job.outcome || '' : '',
        stageEnteredAt: now,
        dateApplied: job.dateApplied || (status !== 'Wishlist' ? now : '')
      }
      await upsertJob(next)
    },
    [jobs, upsertJob]
  )

  const removeJob = useCallback(
    async (id) => {
      await deleteJob(id)
      setJobs((current) => current.filter((j) => j.id !== id))
      flashSaved()
    },
    [flashSaved]
  )

  const exportData = useCallback(async () => {
    const payload = await exportEverything()
    await setMeta('lastBackupAt', payload.exportedAt)
    return payload
  }, [])

  const importJobs = useCallback(
    async (incoming, mode) => {
      if (mode === 'replace') {
        await replaceAllJobs(incoming)
        setJobs(incoming)
      } else {
        await mergeJobs(incoming)
        const current = await getAllJobs()
        setJobs(current)
      }
      flashSaved()
    },
    [flashSaved]
  )

  const importFullBackup = useCallback(
    async (parsed, mode) => {
      await importEverything(parsed, mode)
      const current = await getAllJobs()
      setJobs(current)
      flashSaved()
      return current
    },
    [flashSaved]
  )

  const lastBackupAt = useCallback(() => getMeta('lastBackupAt'), [])

  return {
    jobs,
    loading,
    savedAt,
    error,
    upsertJob,
    moveJob,
    removeJob,
    exportData,
    importJobs,
    importFullBackup,
    lastBackupAt
  }
}
