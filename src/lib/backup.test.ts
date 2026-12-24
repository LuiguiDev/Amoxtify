import { describe, expect, it } from 'vitest'
import { BACKUP_VERSION, backupFileName, createBackup, parseBackup, serializeBackup, type BackupState } from './backup'
import { createBook } from './library'

const emptyState: BackupState = {
  overrides: {},
  addedBooks: [],
  covers: {},
  history: {},
  profile: { name: 'Ana', handle: '', photo: null },
  favorites: [],
}

const book = createBook({ id: 'local-1', title: 'Árbol', author: 'Ana', isbn: null, isbn13: '9781234567890', coverId: 42, pages: 120 }, '2026-01-01')
const state: BackupState = {
  overrides: { [book.id]: { rating: null, dateRead: '2026-02', shelf: 'read' }, 'csv-id': { removed: true, currentPage: 8 } },
  addedBooks: [book],
  covers: { [book.id]: 'data:image/jpeg;base64,YQ==' },
  history: { [book.id]: [{ date: '2026-01-20', page: 40 }], 'csv-id': [] },
  profile: { name: 'Ana', handle: '@ana', photo: 'data:image/jpeg;base64,Yg==' },
  favorites: [book.id, 'another-id'],
}

describe('reading data backup', () => {
  it('creates a versioned, timestamped backup and pretty-prints all six sections', () => {
    const backup = createBackup(state)
    expect(backup).toEqual({ version: BACKUP_VERSION, exportedAt: expect.any(String), ...state })
    expect(new Date(backup.exportedAt).toISOString()).toBe(backup.exportedAt)
    expect(serializeBackup(backup)).toBe(JSON.stringify(backup, null, 2))
  })

  it.each([state, emptyState])('round-trips saved data, including empty collections', (data) => {
    const backup = createBackup(data)
    expect(parseBackup(serializeBackup(backup))).toEqual(backup)
  })

  it.each(['', '{', 'not JSON'])('rejects invalid JSON: %j', (raw) => {
    expect(() => parseBackup(raw)).toThrow('El archivo no contiene JSON válido.')
  })

  it.each([
    { version: 2 },
    { exportedAt: '2026-01-20' },
    { exportedAt: '2026-01-20T99:00:00Z' },
    { overrides: undefined },
    { addedBooks: {} },
    { covers: null },
    { history: [] },
    { profile: { name: 'Ana', handle: '', photo: 42 } },
    { favorites: 'local-1' },
  ])('rejects an invalid backup envelope: %j', (changes) => {
    expect(() => parseBackup(JSON.stringify({ ...createBackup(emptyState), ...changes }))).toThrow('El archivo no es un respaldo válido de Amoxtify.')
  })

  it('filters corrupted collection entries without discarding valid data', () => {
    const backup = createBackup(state)
    const raw = JSON.stringify({
      ...backup,
      overrides: { ...backup.overrides, [book.id]: { ...backup.overrides[book.id], author: 42 }, bad: null },
      addedBooks: [...backup.addedBooks, { id: 'bad', title: 'Missing author' }, null],
      covers: { ...backup.covers, bad: 42 },
      history: { ...backup.history, [book.id]: [...backup.history[book.id], { date: '2026-01-20', page: '40' }, null], bad: {} },
      favorites: [book.id, null, 'another-id'],
    })

    expect(parseBackup(raw)).toEqual(backup)
  })

  it.each(['https://example.com/image.jpg', 'http://example.com/image.jpg', 'data:text/plain;base64,YQ==', 'data:image/'])(
    'ignores non-image-data URLs in covers and profile photos: %s',
    (url) => {
      const backup = createBackup(state)
      const raw = JSON.stringify({
        ...backup,
        covers: { ...backup.covers, external: url },
        profile: { ...backup.profile, photo: url },
      })

      expect(parseBackup(raw)).toEqual({ ...backup, profile: { ...backup.profile, photo: null } })
    },
  )

  it('names files using the local date with padded month and day', () => {
    expect(backupFileName(new Date(2026, 0, 9))).toBe('amoxtlify-respaldo-2026-01-09.json')
    expect(backupFileName()).toMatch(/^amoxtlify-respaldo-\d{4}-\d{2}-\d{2}\.json$/)
  })
})
