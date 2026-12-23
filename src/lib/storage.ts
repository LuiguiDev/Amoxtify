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
