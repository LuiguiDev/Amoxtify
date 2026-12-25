import type { BackupState } from './backup'
import { loadRecord, readStorage, writeStorageAtomically, type StorageEntry } from './storage'
import type { Book, BookOverride, ProgressEntry, ProgressLog } from './types'

export type LibraryData = Pick<BackupState, 'overrides' | 'addedBooks' | 'covers' | 'history'>

export const LIBRARY_KEYS = {
  overrides: 'lecturas:overrides:v1',
  addedBooks: 'lecturas:added:v1',
  covers: 'lecturas:covers:v1',
  history: 'lecturas:history:v1',
} satisfies Record<keyof LibraryData, string>

const SECTIONS = Object.keys(LIBRARY_KEYS) as (keyof LibraryData)[]

const isEntry = (entry: Partial<ProgressEntry> | null) => typeof entry?.date === 'string' && typeof entry.page === 'number'

function loadHistory(): ProgressLog {
  const saved = Object.entries(loadRecord<unknown>(LIBRARY_KEYS.history))
  return Object.fromEntries(saved.flatMap(([id, entries]) => (Array.isArray(entries) ? [[id, entries.filter(isEntry)]] : [])))
}

function loadAddedBooks(): Book[] {
  const saved = readStorage(LIBRARY_KEYS.addedBooks)
  return Array.isArray(saved) ? saved.filter((book: Partial<Book> | null) => typeof book?.id === 'string' && typeof book.title === 'string') : []
}

export function loadLibrary(): LibraryData {
  return {
    overrides: loadRecord<BookOverride>(LIBRARY_KEYS.overrides),
    addedBooks: loadAddedBooks(),
    covers: loadRecord<string>(LIBRARY_KEYS.covers),
    history: loadHistory(),
  }
}

export function saveLibrary(
  storage: Storage,
  data: LibraryData,
  changes: Partial<LibraryData>,
  additionalEntries: readonly StorageEntry[] = [],
): LibraryData {
  const changed = SECTIONS.filter((section) => changes[section] !== undefined && changes[section] !== data[section])
  writeStorageAtomically(storage, [...changed.map((section): StorageEntry => [LIBRARY_KEYS[section], changes[section]]), ...additionalEntries])
  return { ...data, ...Object.fromEntries(changed.map((section) => [section, changes[section]])) }
}
