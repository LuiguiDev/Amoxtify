import type { BookDraft, LibraryBook } from '../lib/types'

export interface BookDetailsFormValue extends Omit<BookDraft, 'pages'> {
  pages: string
  currentPage: string
  cover: string | null
}

export interface BookDetailsSubmission {
  draft: BookDraft
  currentPage: number
  cover: string | null
}

export function detailsFormFromDraft(draft: BookDraft): BookDetailsFormValue {
  return { ...draft, pages: draft.pages ? String(draft.pages) : '', currentPage: '', cover: null }
}

export function detailsFormFromBook(book: LibraryBook): BookDetailsFormValue {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    isbn: book.isbn,
    isbn13: book.isbn13,
    coverId: book.coverId,
    pages: book.pages ? String(book.pages) : '',
    currentPage: book.currentPage ? String(book.currentPage) : '',
    cover: book.cover,
  }
}

export function positiveInt(value: string): number | null {
  const n = Number.parseInt(value, 10)
  return n > 0 ? n : null
}
