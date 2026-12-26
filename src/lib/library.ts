import { shortTitle } from './goodreads'
import type { Book, BookDraft, Covers, LibraryBook, Overrides, ProgressEntry, ProgressLog } from './types'

export function clampPage(page: number, pages: number | null): number {
  return Math.min(Math.max(0, Math.round(page)), pages ?? Number.POSITIVE_INFINITY)
}

export const OPINION_MAX_LENGTH = 120

export const byDate = (a: ProgressEntry, b: ProgressEntry) => a.date.localeCompare(b.date)

export function applyOverrides(
  books: Book[],
  overrides: Overrides,
  covers: Covers = {},
  log: ProgressLog = {},
): LibraryBook[] {
  return books.flatMap((book) => {
    const override = overrides[book.id] ?? {}
    if (override.removed) return []
    const shelf = override.shelf ?? book.shelf
    const title = override.title ?? book.title
    const author = override.author ?? book.author
    const isbn = override.isbn === undefined ? book.isbn : override.isbn
    const isbn13 = override.isbn13 === undefined ? book.isbn13 : override.isbn13
    const coverId = override.coverId === undefined ? book.coverId : override.coverId
    const pages = override.pages === undefined ? book.pages : override.pages
    const undated = override.currentPage === undefined ? [] : [{ date: book.dateAdded ?? todayIso(), page: override.currentPage }]
    const history = [...(log[book.id] ?? undated)].sort(byDate)
    const lastPage = history.at(-1)?.page ?? 0
    const currentPage = shelf === 'read' ? pages ?? lastPage : clampPage(lastPage, pages)
    const rating = override.rating === undefined ? book.rating : override.rating
    return {
      ...book,
      title,
      shortTitle: override.title === undefined ? book.shortTitle : shortTitle(title),
      author,
      isbn,
      isbn13,
      coverId,
      pages,
      shelf,
      dateRead: override.dateRead ?? book.dateRead,
      rating,
      currentPage,
      history,
      cover: covers[book.id] ?? null,
      opinion: override.opinion ?? '',
    }
  })
}

export function withEntry(history: ProgressEntry[], entry: ProgressEntry): ProgressEntry[] {
  return [...history.filter((saved) => saved.date !== entry.date), entry].sort(byDate)
}

export interface YearMonth {
  year: number
  month: number | null
}

export const toYearMonth = (date: string): YearMonth => ({ year: Number(date.slice(0, 4)), month: date.length >= 7 ? Number(date.slice(5, 7)) : null })

export const fromYearMonth = ({ year, month }: YearMonth) => (month ? `${year}-${String(month).padStart(2, '0')}` : String(year))

export function currentlyReading(books: LibraryBook[]): LibraryBook[] {
  const position = (book: LibraryBook) => book.shelfPosition ?? Number.MAX_SAFE_INTEGER
  return books
    .map((book, index) => ({ book, index }))
    .filter(({ book }) => book.shelf === 'currently-reading')
    .sort((a, b) => (b.book.dateAdded ?? '').localeCompare(a.book.dateAdded ?? '') || position(b.book) - position(a.book) || b.index - a.index)
    .map(({ book }) => book)
}

export function sortByLatestProgress<T extends Pick<LibraryBook, 'history' | 'dateAdded'>>(books: readonly T[]): T[] {
  return [...books].sort((a, b) => {
    const aDate = a.history.at(-1)?.date
    const bDate = b.history.at(-1)?.date
    if (aDate === undefined && bDate === undefined) return (b.dateAdded ?? '').localeCompare(a.dateAdded ?? '')
    if (aDate === undefined) return 1
    if (bDate === undefined) return -1
    return bDate.localeCompare(aDate)
  })
}

export function progressPercent(book: Pick<LibraryBook, 'currentPage' | 'pages'>): number | null {
  return book.pages ? Math.floor((book.currentPage / book.pages) * 100) : null
}

export function todayIso(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function newBookId(): string {
  return `local-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export function createBook(draft: BookDraft, dateAdded = todayIso()): Book {
  const title = draft.title.trim()
  return {
    id: draft.id,
    title,
    shortTitle: shortTitle(title),
    author: draft.author.trim() || 'Autor desconocido',
    isbn: draft.isbn,
    isbn13: draft.isbn13,
    coverId: draft.coverId,
    rating: null,
    pages: draft.pages,
    dateRead: null,
    dateAdded,
    shelf: 'currently-reading',
    shelfPosition: null,
  }
}

export const asFinished = (book: Book, finish: YearMonth, rating: number | null): Book => ({ ...book, shelf: 'read', dateRead: fromYearMonth(finish), rating })

type Identity = Pick<Book, 'title' | 'author' | 'isbn' | 'isbn13'>

export const normalize = (value: string) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

export function isSameBook(a: Identity, b: Identity): boolean {
  const isbns = [a.isbn, a.isbn13].filter(Boolean)
  if ([b.isbn, b.isbn13].some((isbn) => isbn && isbns.includes(isbn))) return true
  return normalize(shortTitle(a.title)) === normalize(shortTitle(b.title)) && normalize(a.author) === normalize(b.author)
}

export interface ReadingSpan {
  start: string | null
  end: string
  days: number | null
}

const DAY_MS = 86_400_000

const isFullDate = (date: string | null | undefined): date is string => date?.length === 10

export function readingSpan(book: Pick<LibraryBook, 'history' | 'dateAdded' | 'dateRead'>, today = todayIso()): ReadingSpan {
  const end = book.dateRead ?? today
  const first = book.history[0]?.date ?? book.dateAdded
  const start = isFullDate(first) && isFullDate(end) && first <= end ? first : null
  const days = start ? Math.max(1, Math.round((Date.parse(end) - Date.parse(start)) / DAY_MS)) : null
  return { start, end, days }
}
