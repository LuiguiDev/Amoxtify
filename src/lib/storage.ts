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

interface StorageChange {
  key: string
  previous: string | null
  next: string
}

const growth = ({ previous, next }: StorageChange) => next.length - (previous?.length ?? 0)

export function writeStorageAtomically(storage: Storage, entries: readonly StorageEntry[]) {
  const changes = entries
    .map(([key, value]): StorageChange => ({ key, previous: storage.getItem(key), next: JSON.stringify(value) }))
    .sort((a, b) => growth(a) - growth(b))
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

export function saveErrorMessage(error: unknown): string {
  return error instanceof DOMException && error.name === 'QuotaExceededError'
    ? 'No queda espacio para guardar los cambios. Quita alguna portada propia para liberar espacio.'
    : 'No se pudieron guardar los cambios.'
}
