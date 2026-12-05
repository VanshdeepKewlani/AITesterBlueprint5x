import { useRef, useState } from 'react'
import { normalizeImportedJob } from '../db/index.js'

export default function ImportDialog({ open, onClose, onImport }) {
  const [fileJobs, setFileJobs] = useState(null)
  const [fullPayload, setFullPayload] = useState(null)
  const [fileName, setFileName] = useState('')
  const [invalid, setInvalid] = useState([])
  const [mode, setMode] = useState('merge')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const inputRef = useRef(null)

  if (!open) return null

  function reset() {
    setFileJobs(null)
    setFileName('')
    setInvalid([])
    setError('')
    setBusy(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  function close() {
    reset()
    onClose()
  }

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setFileName(file.name)
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      const rawJobs = Array.isArray(parsed) ? parsed : parsed.jobs
      if (!Array.isArray(rawJobs)) {
        setError('No job list found. Expected an array or { jobs: [...] }.')
        setFileJobs(null)
        return
      }
      const good = []
      const bad = []
      rawJobs.forEach((raw, i) => {
        const normalized = normalizeImportedJob(raw)
        if (normalized) good.push(normalized)
        else bad.push(i + 1)
      })
      setFullPayload({ ...parsed, jobs: good })
      setFileJobs(good)
      setInvalid(bad)
      if (!good.length) setError('None of the jobs in this file have a company and role.')
    } catch {
      setError('That file is not valid JSON.')
      setFileJobs(null)
    }
  }

  async function confirm() {
    if (!fileJobs?.length) return
    setBusy(true)
    try {
      await onImport(fullPayload || { jobs: fileJobs }, mode)
      close()
    } catch (err) {
      console.error(err)
      setError('Import failed. Nothing was changed.')
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <button type="button" aria-label="Close import dialog" onClick={close} className="absolute inset-0 bg-plum-950/45" />
      <div role="dialog" aria-modal="true" aria-labelledby="import-title" className="card-surface relative w-full max-w-md p-5">
        <h2 id="import-title" className="text-base font-semibold">Import backup</h2>
        <p className="mt-1 text-xs text-plum-900/50 dark:text-cream-100/35">
          Choose a JSON export from this app. Nothing is written until you confirm.
        </p>

        <label className="label mt-4" htmlFor="import-file">Backup file</label>
        <input
          id="import-file"
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleFile}
          className="field cursor-pointer text-xs file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-2 file:py-1 file:text-xs dark:file:bg-plum-900/10"
        />
        {fileName ? <p className="mt-1 text-[11px] text-plum-900/50">{fileName}</p> : null}

        {error ? <p className="mt-2 rounded bg-coral-500/10 p-2 text-xs text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p> : null}

        {fileJobs?.length ? (
          <div className="mt-3 rounded-lg bg-cream-100/70 p-3 text-xs dark:bg-plum-900/5">
            <p className="font-medium text-plum-900/80 dark:text-cream-100/90">
              {fileJobs.length} valid {fileJobs.length === 1 ? 'job' : 'jobs'} found
            </p>
            {invalid.length ? (
              <p className="mt-1 text-amber-brand-500 dark:text-amber-400">
                {invalid.length} skipped (missing company or role): row{invalid.length > 1 ? 's' : ''}{' '}
                {invalid.slice(0, 8).join(', ')}{invalid.length > 8 ? '…' : ''}
              </p>
            ) : null}
          </div>
        ) : null}

        <fieldset className="mt-4" disabled={!fileJobs?.length}>
          <legend className="label">How should it be applied?</legend>
          <div className="space-y-1.5">
            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-plum-900/10 p-2.5 text-xs dark:border-white/10">
              <input type="radio" name="import-mode" className="mt-0.5 accent-blue-600" checked={mode === 'merge'} onChange={() => setMode('merge')} />
              <span>
                <span className="font-medium">Merge</span>
                <span className="block text-plum-900/50 dark:text-cream-100/35">Keep existing jobs. Imported jobs with the same ID overwrite theirs.</span>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-plum-900/10 p-2.5 text-xs dark:border-white/10">
              <input type="radio" name="import-mode" className="mt-0.5 accent-blue-600" checked={mode === 'replace'} onChange={() => setMode('replace')} />
              <span>
                <span className="font-medium text-coral-600 dark:text-red-400">Replace everything</span>
                <span className="block text-plum-900/50 dark:text-cream-100/35">Deletes all current jobs and history first. Export a backup before using this.</span>
              </span>
            </label>
          </div>
        </fieldset>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={close}>Cancel</button>
          <button type="button" className="btn-primary" onClick={confirm} disabled={!fileJobs?.length || busy}>
            {busy ? 'Importing…' : mode === 'replace' ? 'Replace all' : 'Merge'}
          </button>
        </div>
      </div>
    </div>
  )
}
