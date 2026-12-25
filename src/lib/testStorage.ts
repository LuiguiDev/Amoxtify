export function storageWithQuota(initial: Record<string, string> = {}, limit = Infinity) {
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
