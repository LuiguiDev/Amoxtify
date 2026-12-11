import { useCallback, useEffect, useMemo, useState } from 'react'
import { CSV_BOOKS, MOCK_PROGRESS } from '../data'
import { applyOverrides, todayIso } from '../lib/library'
import type { Book, BookOverride, Overrides } from '../lib/types'

const OVERRIDES_KEY = 'lecturas:overrides:v1'
const ADDED_BOOKS_KEY = 'lecturas:added:v1'

function readStorage(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function loadOverrides(): Overrides {
  const saved = readStorage(OVERRIDES_KEY)
  return saved && typeof saved === 'object' && !Array.isArray(saved) ? (saved as Overrides) : {}
}

function loadAddedBooks(): Book[] {
  const saved = readStorage(ADDED_BOOKS_KEY)
  return Array.isArray(saved) ? saved.filter((book: Partial<Book> | null) => typeof book?.id === 'string' && typeof book.title === 'string') : []
}

function useStoredState<T>(key: string, load: () => T) {
  const [value, setValue] = useState(load)
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value])
  return [value, setValue] as const
}

export function useLibrary() {
  const [overrides, setOverrides] = useStoredState(OVERRIDES_KEY, loadOverrides)
  const [addedBooks, setAddedBooks] = useStoredState(ADDED_BOOKS_KEY, loadAddedBooks)

  const books = useMemo(() => applyOverrides([...CSV_BOOKS, ...addedBooks], MOCK_PROGRESS, overrides), [addedBooks, overrides])

  const setOverride = useCallback(
    (id: string, override: BookOverride | undefined) => {
      setOverrides((current) => {
        const next = { ...current }
        if (override) next[id] = override
        else delete next[id]
        return next
      })
    },
    [setOverrides],
  )

  const updateProgress = useCallback(
    (id: string, currentPage: number) => {
      setOverrides((current) => ({ ...current, [id]: { ...current[id], currentPage } }))
    },
    [setOverrides],
  )

  const finishBook = useCallback(
    (id: string) => {
      const previous = overrides[id]
      setOverride(id, { ...previous, shelf: 'read', dateRead: todayIso() })
      return () => setOverride(id, previous)
    },
    [overrides, setOverride],
  )

  const startReading = useCallback(
    (book: Book, currentPage: number) => {
      setAddedBooks((current) => [...current, book])
      setOverride(book.id, { currentPage })
      return () => {
        setAddedBooks((current) => current.filter((added) => added.id !== book.id))
        setOverride(book.id, undefined)
      }
    },
    [setAddedBooks, setOverride],
  )

  return { books, updateProgress, finishBook, startReading }
}
