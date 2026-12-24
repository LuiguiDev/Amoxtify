import { matchesQuery } from './profile'
import type { finishedByYear, Period } from './stats'

export function filterFinished(groups: ReturnType<typeof finishedByYear>, query: string, period: Period) {
  const search = query.trim()
  if (!search && period === 'all') return groups

  return groups.flatMap((group) => {
    if (period !== 'all' && group.year !== period) return []
    const books = search ? group.books.filter((book) => matchesQuery(book, search)) : group.books
    return books.length ? [{ year: group.year, books }] : []
  })
}
