import { byDate } from './library'
import type { LibraryBook, ProgressEntry } from './types'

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

const inYear = (date: string | null | undefined, year: number) => date?.slice(0, 4) === String(year)

const endOf = (date: string) => (date.length === 4 ? `${date}-12-31` : date.length === 7 ? `${date}-31` : date)

const byFinish = (a: LibraryBook, b: LibraryBook) => (finishedOn(b) ?? '').localeCompare(finishedOn(a) ?? '')

function progressSeries(book: LibraryBook): ProgressEntry[] {
  const finished = finishedOn(book)
  return finished ? [...book.history, { date: endOf(finished), page: book.currentPage }].sort(byDate) : book.history
}

const pageOn = (series: ProgressEntry[], date: string) => series.findLast((entry) => entry.date <= date)?.page ?? 0

export function pagesRead(book: LibraryBook, period: Period): number {
  const series = progressSeries(book)
  const pages = period === 'all' ? series.at(-1)?.page ?? 0 : pageOn(series, `${period}-12-31`) - pageOn(series, `${period - 1}-12-31`)
  return Math.max(0, pages)
}

export function readingYears(books: LibraryBook[]): number[] {
  const years = new Set(books.flatMap((book) => progressSeries(book).map((entry) => Number(entry.date.slice(0, 4)))))
  const active = (year: number) => books.some((book) => inYear(finishedOn(book), year) || pagesRead(book, year) > 0)
  return [...years].filter(active).sort((a, b) => b - a)
}

export function finishedByYear(books: LibraryBook[]): { year: number; books: LibraryBook[] }[] {
  const groups = new Map<number, LibraryBook[]>()
  for (const book of books.filter((candidate) => finishedOn(candidate)).sort(byFinish)) {
    const year = Number(finishedOn(book)?.slice(0, 4))
    groups.set(year, [...(groups.get(year) ?? []), book])
  }
  return [...groups].map(([year, list]) => ({ year, books: list }))
}

export interface YearTotals {
  year: number
  books: number
  pages: number
}

export function yearlyTotals(books: LibraryBook[]): YearTotals[] {
  const years = readingYears(books)
  const first = years.at(-1) ?? 0
  return Array.from({ length: years.length && years[0] - first + 1 }, (_, index) => {
    const year = first + index
    return {
      year,
      books: books.filter((book) => inYear(finishedOn(book), year)).length,
      pages: books.reduce((sum, book) => sum + pagesRead(book, year), 0),
    }
  })
}

function average(values: number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null
}

export function readingSummary(books: LibraryBook[], period: Period, currentYear = new Date().getFullYear()): ReadingSummary {
  const inPeriod = (date: string | null) => date !== null && (period === 'all' || inYear(date, period))
  const read = books.filter((book) => inPeriod(finishedOn(book))).sort(byFinish)
  const years = period === 'all' ? readingYears(books) : [period]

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
    from: years.at(-1) ?? currentYear,
    to: years[0] ?? currentYear,
    books: read,
    pages: books.reduce((sum, book) => sum + pagesRead(book, period), 0),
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
