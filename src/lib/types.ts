export type Shelf = 'read' | 'currently-reading' | 'to-read'

export interface Book {
  id: string
  title: string
  shortTitle: string
  author: string
  isbn: string | null
  isbn13: string | null
  rating: number | null
  pages: number | null
  dateRead: string | null
  dateAdded: string | null
  shelf: Shelf
  shelfPosition: number | null
}

export interface LibraryBook extends Book {
  currentPage: number
}

export interface BookOverride {
  currentPage?: number
  shelf?: Shelf
  dateRead?: string
}

export type Overrides = Record<string, BookOverride>
