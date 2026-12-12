import { shortTitle } from './goodreads'
import type { Book, BookDraft, Covers, LibraryBook, Overrides } from './types'

export function clampPage(page: number, pages: number | null): number {
  return Math.min(Math.max(0, Math.round(page)), pages ?? Number.POSITIVE_INFINITY)
}

export function applyOverrides(books: Book[], progress: Record<string, number>, overrides: Overrides, covers: Covers = {}): LibraryBook[] {
  return books.map((book) => {
    const override = overrides[book.id] ?? {}
    const shelf = override.shelf ?? book.shelf
    const currentPage = shelf === 'read'
      ? book.pages ?? 0
      : clampPage(override.currentPage ?? progress[book.id] ?? 0, book.pages)
    return { ...book, shelf, dateRead: override.dateRead ?? book.dateRead, currentPage, cover: covers[book.id] ?? null }
  })
}

export function currentlyReading(books: LibraryBook[]): LibraryBook[] {
  const position = (book: LibraryBook) => book.shelfPosition ?? Number.MAX_SAFE_INTEGER
  return books.filter((book) => book.shelf === 'currently-reading').sort((a, b) => position(a) - position(b))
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

type Identity = Pick<Book, 'title' | 'author' | 'isbn' | 'isbn13'>

export const normalize = (value: string) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

export function isSameBook(a: Identity, b: Identity): boolean {
  const isbns = [a.isbn, a.isbn13].filter(Boolean)
  if ([b.isbn, b.isbn13].some((isbn) => isbn && isbns.includes(isbn))) return true
  return normalize(shortTitle(a.title)) === normalize(shortTitle(b.title)) && normalize(a.author) === normalize(b.author)
}
