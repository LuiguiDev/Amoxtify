import type { LibraryBook } from './types'

export interface AuthorStats {
  name: string
  count: number
  averageRating: number | null
}

export interface YearInBooks {
  year: number
  books: LibraryBook[]
  pages: number
  topAuthor: AuthorStats | null
  highlight: LibraryBook | null
}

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

export function yearInBooks(books: LibraryBook[], year: number): YearInBooks {
  const read = books
    .filter((book) => finishedOn(book)?.startsWith(`${year}-`))
    .sort((a, b) => (finishedOn(b) ?? '').localeCompare(finishedOn(a) ?? ''))

  const byAuthor = new Map<string, LibraryBook[]>()
  for (const book of read) byAuthor.set(book.author, [...(byAuthor.get(book.author) ?? []), book])

  const authors = [...byAuthor].map(([name, list]) => ({
    name,
    list,
    averageRating: average(list.flatMap((book) => book.rating ?? [])),
  }))
  authors.sort((a, b) => b.list.length - a.list.length || (b.averageRating ?? 0) - (a.averageRating ?? 0))

  const top = authors[0]
  return {
    year,
    books: read,
    pages: read.reduce((sum, book) => sum + (book.pages ?? 0), 0),
    topAuthor: top ? { name: top.name, count: top.list.length, averageRating: top.averageRating } : null,
    highlight: top ? [...top.list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))[0] : null,
  }
}
