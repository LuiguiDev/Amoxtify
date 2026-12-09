import type { Book, LibraryBook, Overrides } from './types'

export function clampPage(page: number, pages: number | null): number {
  return Math.min(Math.max(0, Math.round(page)), pages ?? Number.POSITIVE_INFINITY)
}

export function applyOverrides(books: Book[], progress: Record<string, number>, overrides: Overrides): LibraryBook[] {
  return books.map((book) => {
    const override = overrides[book.id] ?? {}
    const shelf = override.shelf ?? book.shelf
    const currentPage = shelf === 'read'
      ? book.pages ?? 0
      : clampPage(override.currentPage ?? progress[book.id] ?? 0, book.pages)
    return { ...book, shelf, dateRead: override.dateRead ?? book.dateRead, currentPage }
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
