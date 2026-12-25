import { describe, expect, it } from 'vitest'
import { createBackup } from './backup'
import { createBook } from './library'
import { LIBRARY_KEYS, saveLibrary, type LibraryData } from './libraryStorage'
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
