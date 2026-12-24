import { describe, expect, it } from 'vitest'
import { writeStorageAtomically } from './storage'

function storageWithQuota(initial: Record<string, string> = {}, limit = Infinity) {
  const values = new Map(Object.entries(initial))
  const storage: Storage = {
    get length() {
      return values.size
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => Array.from(values.keys())[index] ?? null,
    removeItem: (key) => { values.delete(key) },
    setItem: (key, value) => {
      const others = Array.from(values).reduce((size, [id, stored]) => size + (id === key ? 0 : stored.length), 0)
      if (others + value.length > limit) throw new DOMException('Quota exceeded', 'QuotaExceededError')
      values.set(key, value)
    },
  }
  return storage
}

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
})
