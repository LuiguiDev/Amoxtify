import type { LibraryBook } from './types'

export type Period = number | 'all'

export interface AuthorStats {
  name: string
  count: number
  averageRating: number | null
}

export interface ReadingSummary {
  period: Period
  from: number
  to: number
  books: LibraryBook[]
  pages: number
  authors: AuthorStats[]
  topAuthor: AuthorStats | null
  highlight: LibraryBook | null
}

export const MIN_BOOKS_FOR_RATING = 2

export function finishedOn(book: LibraryBook): string | null {
  return book.shelf === 'read' ? book.dateRead ?? book.dateAdded : null
}

export function readingYears(books: LibraryBook[]): number[] {
  const years = new Set(books.flatMap((book) => finishedOn(book)?.slice(0, 4) ?? []).map(Number))
  return [...years].sort((a, b) => b - a)
}

function average(values: number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null
}

export function readingSummary(books: LibraryBook[], period: Period, currentYear = new Date().getFullYear()): ReadingSummary {
  const inPeriod = (date: string | null) => date !== null && (period === 'all' || date.startsWith(`${period}-`))
  const read = books
    .filter((book) => inPeriod(finishedOn(book)))
    .sort((a, b) => (finishedOn(b) ?? '').localeCompare(finishedOn(a) ?? ''))

  const yearOf = (book: LibraryBook | undefined) => (book ? Number(finishedOn(book)?.slice(0, 4)) : currentYear)
  const [from, to] = period === 'all' ? [yearOf(read.at(-1)), yearOf(read[0])] : [period, period]

  const byAuthor = new Map<string, LibraryBook[]>()
  for (const book of read) byAuthor.set(book.author, [...(byAuthor.get(book.author) ?? []), book])

  const authors = [...byAuthor].map(([name, list]) => ({
    name,
    count: list.length,
    averageRating: average(list.flatMap((book) => book.rating ?? [])),
  }))
  authors.sort((a, b) => b.count - a.count || (b.averageRating ?? 0) - (a.averageRating ?? 0))

  const topAuthor = authors[0] ?? null
  return {
    period,
    from,
    to,
    books: read,
    pages: read.reduce((sum, book) => sum + (book.pages ?? 0), 0),
    authors,
    topAuthor,
    highlight: topAuthor ? [...(byAuthor.get(topAuthor.name) ?? [])].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))[0] : null,
  }
}

export function bestRatedAuthors(authors: AuthorStats[]): AuthorStats[] {
  return authors
    .filter((author) => author.count >= MIN_BOOKS_FOR_RATING && author.averageRating !== null)
    .sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0) || b.count - a.count)
}

export function periodPhrase({ period, from }: Pick<ReadingSummary, 'period' | 'from'>): string {
  return period === 'all' ? `desde ${from}` : `en ${period}`
}

export function periodRange({ from, to }: Pick<ReadingSummary, 'from' | 'to'>): string {
  return from === to ? String(from) : `${from}–${to}`
}
