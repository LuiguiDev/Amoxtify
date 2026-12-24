import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CSV_BOOKS, MOCK_HISTORY, MOCK_PROGRESS } from '../data'
import { unifyAuthors } from '../lib/authors'
import type { BackupState } from '../lib/backup'
import { applyOverrides, todayIso, withEntry } from '../lib/library'
import { loadRecord, readStorage, writeStorageAtomically, type StorageEntry } from '../lib/storage'
import type { Book, BookOverride, Covers, Overrides, ProgressEntry, ProgressLog } from '../lib/types'

const OVERRIDES_KEY = 'lecturas:overrides:v1'
const ADDED_BOOKS_KEY = 'lecturas:added:v1'
const COVERS_KEY = 'lecturas:covers:v1'
const HISTORY_KEY = 'lecturas:history:v1'

type LibraryBackup = Pick<BackupState, 'overrides' | 'addedBooks' | 'covers' | 'history'>

const loadOverrides = (): Overrides => loadRecord<BookOverride>(OVERRIDES_KEY)

const loadCovers = (): Covers => loadRecord<string>(COVERS_KEY)

const isEntry = (entry: Partial<ProgressEntry> | null) => typeof entry?.date === 'string' && typeof entry.page === 'number'

function loadHistory(): ProgressLog {
  const saved = Object.entries(loadRecord<unknown>(HISTORY_KEY))
  return Object.fromEntries(saved.flatMap(([id, entries]) => (Array.isArray(entries) ? [[id, entries.filter(isEntry)]] : [])))
}

function loadAddedBooks(): Book[] {
  const saved = readStorage(ADDED_BOOKS_KEY)
  return Array.isArray(saved) ? saved.filter((book: Partial<Book> | null) => typeof book?.id === 'string' && typeof book.title === 'string') : []
}

function useStoredState<T>(key: string, load: () => T) {
  const [value, setValue] = useState(load)
  const persisted = useRef<T | undefined>(undefined)
  useEffect(() => {
    if (value === persisted.current) return
    localStorage.setItem(key, JSON.stringify(value))
    persisted.current = value
  }, [key, value])
  const restoreValue = useCallback((next: T) => {
    persisted.current = next
    setValue(next)
  }, [])
  return [value, setValue, restoreValue] as const
}

function withRecord<T>(record: Record<string, T>, id: string, value: T | undefined): Record<string, T> {
  const next = { ...record }
  if (value === undefined) delete next[id]
  else next[id] = value
  return next
}

export function useLibrary() {
  const [overrides, setOverrides, restoreOverrides] = useStoredState(OVERRIDES_KEY, loadOverrides)
  const [addedBooks, setAddedBooks, restoreAddedBooks] = useStoredState(ADDED_BOOKS_KEY, loadAddedBooks)
  const [log, setLog, restoreHistory] = useStoredState(HISTORY_KEY, loadHistory)
  const [covers, setCovers] = useState(loadCovers)
  const coversRef = useRef(covers)

  const backupState: LibraryBackup = { overrides, addedBooks, covers, history: log }
  const restoreLibrary = useCallback(
    (next: LibraryBackup, additionalEntries: readonly StorageEntry[] = []) => {
      writeStorageAtomically(localStorage, [
        [OVERRIDES_KEY, next.overrides],
        [ADDED_BOOKS_KEY, next.addedBooks],
        [COVERS_KEY, next.covers],
        [HISTORY_KEY, next.history],
        ...additionalEntries,
      ])
      restoreOverrides(next.overrides)
      restoreAddedBooks(next.addedBooks)
      restoreHistory(next.history)
      coversRef.current = next.covers
      setCovers(next.covers)
    },
    [restoreOverrides, restoreAddedBooks, restoreHistory],
  )

  const books = useMemo(
    () => unifyAuthors(applyOverrides([...CSV_BOOKS, ...addedBooks], MOCK_PROGRESS, overrides, covers, { ...MOCK_HISTORY, ...log })),
    [addedBooks, overrides, covers, log],
  )

  const setOverride = useCallback(
    (id: string, override: BookOverride | undefined) => setOverrides((current) => withRecord(current, id, override)),
    [setOverrides],
  )

  const setHistory = useCallback(
    (id: string, history: ProgressEntry[] | undefined) => setLog((current) => withRecord(current, id, history)),
    [setLog],
  )

  const setCover = useCallback((id: string, cover: string | null) => {
    const next = withRecord(coversRef.current, id, cover || undefined)
    localStorage.setItem(COVERS_KEY, JSON.stringify(next))
    coversRef.current = next
    setCovers(next)
  }, [])

  const updateProgress = useCallback(
    (id: string, page: number) => {
      const book = books.find((candidate) => candidate.id === id)
      if (book && page !== book.currentPage) setHistory(id, withEntry(book.history, { date: todayIso(), page }))
    },
    [books, setHistory],
  )

  const updateBook = useCallback(
    (id: string, patch: BookOverride) => setOverrides((current) => withRecord(current, id, { ...current[id], ...patch })),
    [setOverrides],
  )

  const changeWithUndo = useCallback(
    (id: string, patch: BookOverride) => {
      const previous = overrides[id]
      setOverride(id, { ...previous, ...patch })
      return () => setOverride(id, previous)
    },
    [overrides, setOverride],
  )

  const finishBook = useCallback((id: string) => changeWithUndo(id, { shelf: 'read', dateRead: todayIso() }), [changeWithUndo])

  const removeBook = useCallback((id: string) => changeWithUndo(id, { removed: true }), [changeWithUndo])

  const startReading = useCallback(
    (book: Book, currentPage: number, cover: string | null) => {
      if (cover) setCover(book.id, cover)
      setAddedBooks((current) => [...current, book])
      if (currentPage > 0) setHistory(book.id, [{ date: book.dateAdded ?? todayIso(), page: currentPage }])
      return () => {
        setAddedBooks((current) => current.filter((added) => added.id !== book.id))
        setHistory(book.id, undefined)
        if (cover) setCover(book.id, null)
      }
    },
    [setAddedBooks, setHistory, setCover],
  )

  return { books, updateProgress, setHistory, updateBook, finishBook, removeBook, startReading, setCover, backupState, restoreLibrary }
}
