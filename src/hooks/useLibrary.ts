import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CSV_BOOKS, MOCK_PROGRESS } from '../data'
import { unifyAuthors } from '../lib/authors'
import { applyOverrides, todayIso } from '../lib/library'
import type { Book, BookOverride, Covers, Overrides } from '../lib/types'

const OVERRIDES_KEY = 'lecturas:overrides:v1'
const ADDED_BOOKS_KEY = 'lecturas:added:v1'
const COVERS_KEY = 'lecturas:covers:v1'

function readStorage(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function loadRecord<T>(key: string): Record<string, T> {
  const saved = readStorage(key)
  return saved && typeof saved === 'object' && !Array.isArray(saved) ? (saved as Record<string, T>) : {}
}

const loadOverrides = (): Overrides => loadRecord<BookOverride>(OVERRIDES_KEY)

const loadCovers = (): Covers => loadRecord<string>(COVERS_KEY)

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
  const [covers, setCovers] = useState(loadCovers)
  const coversRef = useRef(covers)

  const books = useMemo(
    () => unifyAuthors(applyOverrides([...CSV_BOOKS, ...addedBooks], MOCK_PROGRESS, overrides, covers)),
    [addedBooks, overrides, covers],
  )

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

  const setCover = useCallback((id: string, cover: string | null) => {
    const next = { ...coversRef.current }
    if (cover) next[id] = cover
    else delete next[id]
    localStorage.setItem(COVERS_KEY, JSON.stringify(next))
    coversRef.current = next
    setCovers(next)
  }, [])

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
    (book: Book, currentPage: number, cover: string | null) => {
      if (cover) setCover(book.id, cover)
      setAddedBooks((current) => [...current, book])
      setOverride(book.id, { currentPage })
      return () => {
        setAddedBooks((current) => current.filter((added) => added.id !== book.id))
        setOverride(book.id, undefined)
        if (cover) setCover(book.id, null)
      }
    },
    [setAddedBooks, setOverride, setCover],
  )

  return { books, updateProgress, finishBook, startReading, setCover }
}
