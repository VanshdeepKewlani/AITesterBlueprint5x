import { useCallback, useEffect, useState } from 'react'

const THEME_KEY = 'job-tracker-v2:theme'

function initialTheme() {
  const stored = localStorage.getItem(THEME_KEY)
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState(initialTheme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  const toggle = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  return { theme, toggle }
}

export function useToast() {
  const [toasts, setToasts] = useState([])

  const push = useCallback((message, tone = 'info') => {
    const id = crypto.randomUUID()
    setToasts((current) => [...current, { id, message, tone }])
    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id))
  }, [])

  return { toasts, push, dismiss }
}

export function usePersistentStorage() {
  const [state, setState] = useState({ checked: false, persisted: false })

  useEffect(() => {
    let cancelled = false
    async function check() {
      try {
        const persisted = navigator.storage?.persisted
          ? await navigator.storage.persisted()
          : false
        if (cancelled) return
        if (persisted) {
          setState({ checked: true, persisted: true })
          return
        }
        const granted = navigator.storage?.persist ? await navigator.storage.persist() : false
        if (!cancelled) setState({ checked: true, persisted: granted })
      } catch {
        if (!cancelled) setState({ checked: true, persisted: false })
      }
    }
    check()
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
