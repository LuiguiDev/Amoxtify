import { todayIso } from './library'
import type { Book, BookOverride, Covers, Overrides, Profile, ProgressEntry, ProgressLog, Shelf } from './types'

export const BACKUP_VERSION = 1

export interface BackupData {
  version: typeof BACKUP_VERSION
  exportedAt: string
  overrides: Overrides
  addedBooks: Book[]
  covers: Covers
  history: ProgressLog
  profile: Profile
  favorites: string[]
}

export type BackupState = Omit<BackupData, 'version' | 'exportedAt'>

export function createBackup(data: BackupState): BackupData {
  return { version: BACKUP_VERSION, exportedAt: new Date().toISOString(), ...data }
}

export const bookCount = ({ addedBooks, overrides }: BackupData) => addedBooks.filter(({ id }) => !overrides[id]?.removed).length

export function serializeBackup(data: BackupData): string {
  return JSON.stringify(data, null, 2)
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
const isString = (value: unknown): value is string => typeof value === 'string'
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const isNullableString = (value: unknown) => value === null || isString(value)
const isNullableNumber = (value: unknown) => value === null || isNumber(value)
const isShelf = (value: unknown): value is Shelf => value === 'read' || value === 'currently-reading' || value === 'to-read'
const isImageDataUrl = (value: unknown): value is string => isString(value) && /^data:image\/[\w.+-]+(?:;[^,]*)?,/i.test(value)

function isCalendarDate(value: unknown): value is string {
  if (!isString(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function isFinishDate(value: unknown): value is string {
  if (!isString(value)) return false
  if (value.length === 4) return isCalendarDate(`${value}-01-01`)
  if (value.length === 7) return isCalendarDate(`${value}-01`)
  return isCalendarDate(value)
}

function isBook(value: unknown): value is Book {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isString(value.shortTitle) &&
    isString(value.author) &&
    isNullableString(value.isbn) &&
    isNullableString(value.isbn13) &&
    isNullableNumber(value.coverId) &&
    isNullableNumber(value.rating) &&
    isNullableNumber(value.pages) &&
    (value.dateRead === null || isFinishDate(value.dateRead)) &&
    (value.dateAdded === null || isCalendarDate(value.dateAdded)) &&
    (value.dateStarted === undefined || value.dateStarted === null || isFinishDate(value.dateStarted)) &&
    isShelf(value.shelf) &&
    isNullableNumber(value.shelfPosition)
  )
}

const overrideFields = {
  currentPage: isNumber,
  shelf: isShelf,
  dateRead: isFinishDate,
  dateStarted: (value: unknown) => value === null || isFinishDate(value),
  rating: isNullableNumber,
  removed: (value: unknown) => typeof value === 'boolean',
  title: isString,
  author: isString,
  isbn: isNullableString,
  isbn13: isNullableString,
  coverId: isNullableNumber,
  pages: isNullableNumber,
  opinion: isString,
} satisfies Record<keyof BookOverride, (value: unknown) => boolean>

function filterOverrides(overrides: Record<string, unknown>): Overrides {
  return Object.fromEntries(
    Object.entries(overrides).flatMap(([id, override]) =>
      isRecord(override)
        ? [[id, Object.fromEntries(Object.entries(overrideFields).flatMap(([key, valid]) => (valid(override[key]) ? [[key, override[key]]] : [])))]]
        : [],
    ),
  )
}

function isEntry(value: unknown): value is ProgressEntry {
  return isRecord(value) && isCalendarDate(value.date) && isNumber(value.page)
}

function isProfile(value: unknown): value is Profile {
  return isRecord(value) && isString(value.name) && isString(value.handle) && isNullableString(value.photo)
}

function isTimestamp(value: unknown): value is string {
  return (
    isString(value) &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    Number.isFinite(Date.parse(value))
  )
}

export function parseBackup(raw: string): BackupData {
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    throw new Error('El archivo no contiene JSON válido.')
  }

  if (
    !isRecord(value) ||
    value.version !== BACKUP_VERSION ||
    !isTimestamp(value.exportedAt) ||
    !isRecord(value.overrides) ||
    !Array.isArray(value.addedBooks) ||
    !isRecord(value.covers) ||
    !isRecord(value.history) ||
    !isProfile(value.profile) ||
    !Array.isArray(value.favorites)
  ) {
    throw new Error('El archivo no es un respaldo válido de Amoxtlify.')
  }

  const { exportedAt, overrides, addedBooks, covers, history, profile, favorites } = value
  return {
    version: BACKUP_VERSION,
    exportedAt,
    overrides: filterOverrides(overrides),
    addedBooks: addedBooks.filter(isBook),
    covers: Object.fromEntries(Object.entries(covers).flatMap(([id, cover]) => (isImageDataUrl(cover) ? [[id, cover]] : []))),
    history: Object.fromEntries(Object.entries(history).flatMap(([id, entries]) => (Array.isArray(entries) ? [[id, entries.filter(isEntry)]] : []))),
    profile: { ...profile, photo: isImageDataUrl(profile.photo) ? profile.photo : null },
    favorites: favorites.filter(isString),
  }
}

export function backupFileName(date = new Date()): string {
  return `amoxtlify-respaldo-${todayIso(date)}.json`
}

export function downloadBackup(data: BackupData): void {
  const url = URL.createObjectURL(new Blob([serializeBackup(data)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = backupFileName(new Date(data.exportedAt))
  try {
    link.click()
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
}
