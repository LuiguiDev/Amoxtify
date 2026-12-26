export type Shelf = 'read' | 'currently-reading' | 'to-read'

export interface Book {
  id: string
  title: string
  shortTitle: string
  author: string
  isbn: string | null
  isbn13: string | null
  coverId: number | null
  rating: number | null
  pages: number | null
  dateRead: string | null
  dateAdded: string | null
  /** `null`: unknown. Missing: taken from the first progress entry or `dateAdded`. Day and month are optional. */
  dateStarted?: string | null
  shelf: Shelf
  shelfPosition: number | null
}

export interface ProgressEntry {
  date: string
  page: number
}

export type ProgressLog = Record<string, ProgressEntry[]>

export interface LibraryBook extends Book {
  currentPage: number
  history: ProgressEntry[]
  cover: string | null
  opinion: string
}

export type BookDraft = Pick<Book, 'id' | 'title' | 'author' | 'isbn' | 'isbn13' | 'coverId' | 'pages'>

export interface BookCandidate extends Omit<BookDraft, 'id'> {
  key: string
  year: number | null
}

export interface BookOverride {
  currentPage?: number
  shelf?: Shelf
  dateRead?: string
  dateStarted?: string | null
  rating?: number | null
  removed?: boolean
  title?: string
  author?: string
  isbn?: string | null
  isbn13?: string | null
  coverId?: number | null
  pages?: number | null
  opinion?: string
}

export interface EditionChanges {
  patch: BookOverride
  currentPage: number
  cover: string | null
}

export type Overrides = Record<string, BookOverride>

export type Covers = Record<string, string>

export interface Profile {
  name: string
  handle: string
  photo: string | null
}
