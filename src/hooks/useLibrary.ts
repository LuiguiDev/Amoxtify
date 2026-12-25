import { useCallback, useMemo, useRef, useState } from 'react'
import { CSV_BOOKS, MOCK_HISTORY, MOCK_PROGRESS } from '../data'
import { unifyAuthors } from '../lib/authors'
import { applyOverrides, todayIso, withEntry } from '../lib/library'
import { loadLibrary, saveLibrary, withBaseBooks, type LibraryData } from '../lib/libraryStorage'
import type { StorageEntry } from '../lib/storage'
import type { Book, BookOverride, EditionChanges, LibraryBook, Overrides, ProgressEntry, ProgressLog } from '../lib/types'

const withGoodreadsBooks = (data: LibraryData) => withBaseBooks(data, { books: CSV_BOOKS, progress: MOCK_PROGRESS, history: MOCK_HISTORY })

function loadWholeLibrary(): LibraryData {
  const saved = loadLibrary()
  const whole = withGoodreadsBooks(saved)
  try {
    return saveLibrary(localStorage, saved, whole)
  } catch {
    return whole
  }
}

function withRecord<T>(record: Record<string, T>, id: string, value: NoInfer<T> | undefined): Record<string, T> {
  if (record[id] === value) return record
  const next = { ...record }
  if (value === undefined) delete next[id]
  else next[id] = value
  return next
}

const withPatch = (overrides: Overrides, id: string, patch: BookOverride) =>
  Object.keys(patch).length ? withRecord(overrides, id, { ...overrides[id], ...patch }) : overrides

const withPage = (history: ProgressLog, book: LibraryBook, page: number) =>
  book.shelf === 'read' || page === book.currentPage ? history : withRecord(history, book.id, withEntry(book.history, { date: todayIso(), page }))

export function useLibrary() {
  const [data, setData] = useState(loadWholeLibrary)
  const latest = useRef(data)
  const { overrides, addedBooks, covers, history } = data

  const commit = useCallback((changes: Partial<LibraryData>, additionalEntries?: readonly StorageEntry[]) => {
    latest.current = saveLibrary(localStorage, latest.current, changes, additionalEntries)
    setData(latest.current)
  }, [])

  const restoreLibrary = useCallback(
    (backup: LibraryData, additionalEntries: readonly StorageEntry[]) => commit(withGoodreadsBooks(backup), additionalEntries),
    [commit],
  )

  const books = useMemo(
    () => unifyAuthors(applyOverrides(addedBooks, {}, overrides, covers, history)),
    [addedBooks, overrides, covers, history],
  )

  const setHistory = useCallback(
    (id: string, entries: ProgressEntry[]) => commit({ history: withRecord(latest.current.history, id, entries) }),
    [commit],
  )

  const setCover = useCallback(
    (id: string, cover: string | null) => commit({ covers: withRecord(latest.current.covers, id, cover ?? undefined) }),
    [commit],
  )

  const updateProgress = useCallback(
    (id: string, page: number) => {
      const book = books.find((candidate) => candidate.id === id)
      if (book) commit({ history: withPage(latest.current.history, book, page) })
    },
    [books, commit],
  )

  const updateBook = useCallback(
    (id: string, patch: BookOverride) => commit({ overrides: withPatch(latest.current.overrides, id, patch) }),
    [commit],
  )

  const saveEdition = useCallback(
    (id: string, { patch, currentPage, cover }: EditionChanges) => {
      const book = books.find((candidate) => candidate.id === id)
      if (!book) return
      commit({
        overrides: withPatch(latest.current.overrides, id, patch),
        covers: withRecord(latest.current.covers, id, cover ?? undefined),
        history: withPage(latest.current.history, book, currentPage),
      })
    },
    [books, commit],
  )

  const changeWithUndo = useCallback(
    (id: string, patch: BookOverride) => {
      const previous = latest.current.overrides[id]
      updateBook(id, patch)
      return () => commit({ overrides: withRecord(latest.current.overrides, id, previous) })
    },
    [updateBook, commit],
  )

  const finishBook = useCallback((id: string) => changeWithUndo(id, { shelf: 'read', dateRead: todayIso() }), [changeWithUndo])

  const removeBook = useCallback((id: string) => changeWithUndo(id, { removed: true }), [changeWithUndo])

  const startReading = useCallback(
    (book: Book, currentPage: number, cover: string | null) => {
      const entries = currentPage > 0 ? [{ date: book.dateAdded ?? todayIso(), page: currentPage }] : undefined
      commit({
        addedBooks: [...latest.current.addedBooks, book],
        covers: withRecord(latest.current.covers, book.id, cover ?? undefined),
        history: withRecord(latest.current.history, book.id, entries),
      })
      return () =>
        commit({
          addedBooks: latest.current.addedBooks.filter((added) => added.id !== book.id),
          covers: withRecord(latest.current.covers, book.id, undefined),
          history: withRecord(latest.current.history, book.id, undefined),
        })
    },
    [commit],
  )

  return {
    books,
    updateProgress,
    setHistory,
    updateBook,
    saveEdition,
    finishBook,
    removeBook,
    startReading,
    setCover,
    backupState: data,
    restoreLibrary,
  }
}
