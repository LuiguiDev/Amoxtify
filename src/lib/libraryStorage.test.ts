import { describe, expect, it } from 'vitest'
import { CSV_BOOKS, MOCK_HISTORY, MOCK_PROGRESS } from '../data'
import { createBackup, parseBackup, serializeBackup } from './backup'
import { applyOverrides, createBook } from './library'
import { LIBRARY_KEYS, saveLibrary, withBaseBooks, type LibraryData } from './libraryStorage'
import { storageWithQuota } from './testStorage'

const book = createBook({ id: 'local-1', title: 'Árbol', author: 'Ana', isbn: null, isbn13: null, coverId: null, pages: 120 }, '2026-01-01')
const data: LibraryData = {
  overrides: { 'csv-1': { rating: 4 } },
  addedBooks: [],
  covers: {},
  history: { 'csv-1': [{ date: '2026-01-02', page: 10 }] },
}
const added = {
  addedBooks: [book],
  covers: { [book.id]: 'data:image/jpeg;base64,YQ==' },
  history: { ...data.history, [book.id]: [{ date: '2026-01-01', page: 40 }] },
}

const saved: Record<string, string> = {
  [LIBRARY_KEYS.overrides]: JSON.stringify(data.overrides),
  [LIBRARY_KEYS.addedBooks]: JSON.stringify(data.addedBooks),
  [LIBRARY_KEYS.covers]: JSON.stringify(data.covers),
  [LIBRARY_KEYS.history]: JSON.stringify(data.history),
}

function contents(storage: Storage): Record<string, string | null> {
  const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index) ?? '')
  return Object.fromEntries(keys.map((key) => [key, storage.getItem(key)]))
}

const sizeOf = (values: Record<string, string | null>) => Object.values(values).join('').length

describe('withBaseBooks', () => {
  const base = { books: CSV_BOOKS, progress: MOCK_PROGRESS, history: MOCK_HISTORY }
  const empty: LibraryData = { overrides: {}, addedBooks: [], covers: {}, history: {} }
  const used: LibraryData = {
    overrides: { '30659': { currentPage: 90 }, '204927599': { title: 'Nexus', pages: 500 }, '32699804': { removed: true }, [book.id]: { rating: 5 } },
    addedBooks: [book],
    covers: { '30659': 'data:image/jpeg;base64,YQ==' },
    history: { '41017368': [{ date: '2020-06-01', page: 50 }], '6483124': [], [book.id]: [{ date: '2026-01-03', page: 40 }] },
  }
  const library = ({ addedBooks, overrides, covers, history }: LibraryData) => applyOverrides(addedBooks, {}, overrides, covers, history)

  it.each([['new', empty], ['used', used]])('leaves a %s library exactly as it was shown with the bundled books', (_name, saved) => {
    const shown = applyOverrides([...CSV_BOOKS, ...saved.addedBooks], MOCK_PROGRESS, saved.overrides, saved.covers, { ...MOCK_HISTORY, ...saved.history })
    expect(library(withBaseBooks(saved, base))).toEqual(shown)
  })

  it('changes nothing once every book is saved, even if its progress was cleared later', () => {
    const migrated = withBaseBooks(used, base)
    expect(withBaseBooks(migrated, base)).toBe(migrated)
    const cleared = { ...migrated, history: {} }
    expect(withBaseBooks(cleared, base)).toBe(cleared)
  })

  it('makes the backup enough to rebuild the whole library', () => {
    const migrated = withBaseBooks(used, base)
    const backup = parseBackup(serializeBackup(createBackup({ ...migrated, profile: { name: 'Ana', handle: '', photo: null }, favorites: [] })))
    expect(backup.addedBooks).toHaveLength(CSV_BOOKS.length + 1)
    expect(library(backup)).toEqual(library(migrated))
  })
})

describe('saveLibrary', () => {
  it('returns the new data and writes only the changed sections', () => {
    const storage = storageWithQuota()
    const overrides = { 'csv-1': { rating: 5 } }
    expect(saveLibrary(storage, data, { overrides, history: data.history })).toEqual({ ...data, overrides })
    expect(contents(storage)).toEqual({ [LIBRARY_KEYS.overrides]: JSON.stringify(overrides) })
  })

  it('throws and keeps the saved data when there is no space left', () => {
    const storage = storageWithQuota(saved, sizeOf(saved))
    const history = { 'csv-1': [...data.history['csv-1'], { date: '2026-01-03', page: 20 }] }
    expect(() => saveLibrary(storage, data, { history })).toThrow('Quota exceeded')
    expect(contents(storage)).toEqual(saved)
  })

  it('adds a book with its cover and progress, or nothing at all', () => {
    const complete = storageWithQuota(saved)
    expect(saveLibrary(complete, data, added)).toEqual({ ...data, ...added })
    const needed = sizeOf(contents(complete))

    for (let limit = sizeOf(saved); limit < needed; limit++) {
      const storage = storageWithQuota(saved, limit)
      expect(() => saveLibrary(storage, data, added)).toThrow('Quota exceeded')
      expect(contents(storage)).toEqual(saved)
    }
  })

  it('takes only the library sections of a whole backup, plus the additional entries', () => {
    const storage = storageWithQuota()
    const backup = createBackup({ ...data, ...added, profile: { name: 'Ana', handle: '', photo: null }, favorites: [book.id] })
    expect(saveLibrary(storage, data, backup, [['favorites', backup.favorites]])).toEqual({ ...data, ...added })
    expect(contents(storage)).toEqual({
      [LIBRARY_KEYS.addedBooks]: JSON.stringify(added.addedBooks),
      [LIBRARY_KEYS.covers]: JSON.stringify(added.covers),
      [LIBRARY_KEYS.history]: JSON.stringify(added.history),
      favorites: JSON.stringify([book.id]),
    })
  })
})
