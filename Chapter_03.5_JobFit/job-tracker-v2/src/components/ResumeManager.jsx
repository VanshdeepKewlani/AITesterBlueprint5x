import { useEffect, useRef, useState } from 'react'
import { getResumes, saveResume, deleteResume, getResumeBlob } from '../db/index.js'

function fmtSize(bytes) {
  if (!bytes) return '0 KB'
  const kb = bytes / 1024
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.round(kb)} KB`
}

export default function ResumeManager({ open, onClose, onPushToast }) {
  const [resumes, setResumes] = useState([])
  const [busy, setBusy] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!open) return
    getResumes().then(setResumes).catch(() => {})
  }, [open])

  if (!open) return null

  async function handleFiles(e) {
    const files = [...(e.target.files || [])]
    if (!files.length) return
    setBusy(true)
    try {
      for (const file of files) {
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
          onPushToast(`${file.name} is not a PDF`, 'error')
          continue
        }
        if (file.size > 8 * 1024 * 1024) {
          onPushToast(`${file.name} is over 8 MB`, 'error')
          continue
        }
        await saveResume({ name: file.name, blob: file })
      }
      setResumes(await getResumes())
      onPushToast('Resume saved in this browser', 'success')
    } catch (err) {
      console.error(err)
      onPushToast('Could not save the resume', 'error')
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function openResume(id) {
    const row = await getResumeBlob(id)
    if (!row?.blob) return
    const url = URL.createObjectURL(row.blob)
    window.open(url, '_blank', 'noopener,noreferrer')
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  }

  async function remove(id) {
    await deleteResume(id)
    setResumes(await getResumes())
    onPushToast('Resume removed', 'success')
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <button type="button" aria-label="Close resume manager" onClick={onClose} className="absolute inset-0 bg-plum-950/45" />
      <div role="dialog" aria-modal="true" aria-labelledby="resume-title" className="card-surface relative w-full max-w-md p-5">
        <h2 id="resume-title" className="text-base font-semibold">Resume manager</h2>
        <p className="mt-0.5 text-[11px] text-plum-900/50 dark:text-cream-100/35">
          PDFs are stored as blobs in this browser only. Nothing is uploaded anywhere.
        </p>

        <label className="label mt-4" htmlFor="resume-file">Attach a PDF (max 8 MB)</label>
        <input
          id="resume-file"
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          onChange={handleFiles}
          disabled={busy}
          className="field cursor-pointer text-xs file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-2 file:py-1 file:text-xs dark:file:bg-plum-900/10"
        />

        <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto">
          {resumes.length ? (
            resumes.map((r) => (
              <li key={r.id} className="flex items-center gap-2 rounded-lg border border-plum-900/10 px-2.5 py-1.5 dark:border-white/10">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{r.name}</p>
                  <p className="text-[10px] text-plum-900/50">{fmtSize(r.size)}</p>
                </div>
                <button type="button" className="text-[10px] text-mint-500 hover:underline dark:text-mint-400" onClick={() => openResume(r.id)}>
                  Open
                </button>
                <button type="button" className="text-[10px] text-coral-600 hover:underline" onClick={() => remove(r.id)}>
                  Remove
                </button>
              </li>
            ))
          ) : (
            <li className="text-[11px] text-plum-900/35">No resumes attached yet.</li>
          )}
        </ul>

        <div className="mt-4 flex justify-end">
          <button type="button" className="btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
