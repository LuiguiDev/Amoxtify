import { useCallback, useEffect, useMemo, useState } from 'react'
import { CSV_BOOKS, MOCK_PROGRESS } from '../data'
import { applyOverrides, todayIso } from '../lib/library'
import type { BookOverride, Overrides } from '../lib/types'

const STORAGE_KEY = 'lecturas:overrides:v1'

function loadOverrides(): Overrides {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? (saved as Overrides) : {}
  } catch {
    return {}
  }
}

export function useLibrary() {
  const [overrides, setOverrides] = useState(loadOverrides)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides))
  }, [overrides])

  const books = useMemo(() => applyOverrides(CSV_BOOKS, MOCK_PROGRESS, overrides), [overrides])

  const setOverride = useCallback((id: string, override: BookOverride | undefined) => {
    setOverrides((current) => {
      const next = { ...current }
      if (override) next[id] = override
      else delete next[id]
      return next
    })
  }, [])

  const updateProgress = useCallback((id: string, currentPage: number) => {
    setOverrides((current) => ({ ...current, [id]: { ...current[id], currentPage } }))
  }, [])

  const finishBook = useCallback(
    (id: string) => {
      const previous = overrides[id]
      setOverride(id, { ...previous, shelf: 'read', dateRead: todayIso() })
      return () => setOverride(id, previous)
    },
    [overrides, setOverride],
  )

  return { books, updateProgress, finishBook }
}
