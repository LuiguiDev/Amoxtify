export function readStorage(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

export function loadRecord<T>(key: string): Record<string, T> {
  const saved = readStorage(key)
  return saved && typeof saved === 'object' && !Array.isArray(saved) ? (saved as Record<string, T>) : {}
}

export type StorageEntry = readonly [key: string, value: unknown]

export function writeStorageAtomically(storage: Storage, entries: readonly StorageEntry[]) {
  const changes = entries.map(([key, value]) => ({ key, previous: storage.getItem(key), next: JSON.stringify(value) }))
  let written = 0

  try {
    for (const { key, next } of changes) {
      storage.setItem(key, next)
      written++
    }
  } catch (error) {
    for (let index = written - 1; index >= 0; index--) {
      const { key, previous } = changes[index]
      if (previous === null) storage.removeItem(key)
      else storage.setItem(key, previous)
    }
    throw error
  }
}
