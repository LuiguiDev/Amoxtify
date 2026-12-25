import { describe, expect, it } from 'vitest'
import { saveErrorMessage, writeStorageAtomically } from './storage'
import { storageWithQuota } from './testStorage'

describe('writeStorageAtomically', () => {
  it('writes every value as JSON without changing other keys', () => {
    const storage = storageWithQuota({ unrelated: 'untouched' })
    writeStorageAtomically(storage, [['library', { id: true }], ['favorites', ['id']]])
    expect(storage.getItem('library')).toBe('{"id":true}')
    expect(storage.getItem('favorites')).toBe('["id"]')
    expect(storage.getItem('unrelated')).toBe('untouched')
  })

  it('leaves storage unchanged if there are no entries', () => {
    const storage = storageWithQuota({ library: '{}' })
    writeStorageAtomically(storage, [])
    expect(storage.length).toBe(1)
    expect(storage.getItem('library')).toBe('{}')
  })

  it('rolls back earlier writes if the last key exceeds quota, including originally absent keys', () => {
    const storage = storageWithQuota({ library: '{ "old": true }', profile: '{}' }, 22)
    expect(() => writeStorageAtomically(storage, [
      ['library', {}],
      ['covers', { book: 'a' }],
      ['profile', { name: 'New name' }],
    ])).toThrow('Quota exceeded')
    expect(storage.getItem('library')).toBe('{ "old": true }')
    expect(storage.getItem('covers')).toBeNull()
    expect(storage.getItem('profile')).toBe('{}')
  })

  it('writes the entries that free space first, whatever their order', () => {
    const storage = storageWithQuota({ covers: '"aaaaaaaa"', history: '"b"' }, 13)
    writeStorageAtomically(storage, [['history', 'bbbbb'], ['covers', 'a']])
    expect(storage.getItem('history')).toBe('"bbbbb"')
    expect(storage.getItem('covers')).toBe('"a"')
  })
})

describe('saveErrorMessage', () => {
  it('explains how to free space only when the storage is full', () => {
    const full = saveErrorMessage(new DOMException('Quota exceeded', 'QuotaExceededError'))
    expect(full).toMatch(/^No queda espacio/)
    expect(saveErrorMessage(new DOMException('Denied', 'SecurityError'))).toBe('No se pudieron guardar los cambios.')
    expect(saveErrorMessage(new Error('QuotaExceededError'))).toBe('No se pudieron guardar los cambios.')
  })
})
