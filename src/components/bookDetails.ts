import { findAuthor } from '../lib/authors'
import { clampPage } from '../lib/library'
import type { BookDraft, BookOverride, LibraryBook } from '../lib/types'

export interface BookDetailsFormValue extends Omit<BookDraft, 'pages'> {
  pages: string
  currentPage: string
  /** The ISBN as typed; `isbn` and `isbn13` hold it once it is complete. */
  isbnText: string
  cover: string | null
}

export interface BookDetailsSubmission {
  draft: BookDraft
  currentPage: number
  cover: string | null
}

export function detailsFormFromDraft(draft: BookDraft): BookDetailsFormValue {
  return { ...draft, pages: draft.pages ? String(draft.pages) : '', currentPage: '', isbnText: draft.isbn13 ?? draft.isbn ?? '', cover: null }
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
    isbnText: book.isbn13 ?? book.isbn ?? '',
    cover: book.cover,
  }
}

export function positiveInt(value: string): number | null {
  const n = Number.parseInt(value, 10)
  return n > 0 ? n : null
}

export function parseIsbn(text: string): Pick<BookDraft, 'isbn' | 'isbn13'> {
  const isbn = text.replace(/[\s-]/g, '').toUpperCase()
  return { isbn: /^\d{9}[\dX]$/.test(isbn) ? isbn : null, isbn13: /^\d{13}$/.test(isbn) ? isbn : null }
}

export function submissionFromForm(form: BookDetailsFormValue, authors: string[]): BookDetailsSubmission {
  const pages = positiveInt(form.pages)
  return {
    draft: {
      id: form.id,
      title: form.title.trim(),
      author: (findAuthor(form.author, authors) ?? form.author).trim() || 'Autor desconocido',
      isbn: form.isbn,
      isbn13: form.isbn13,
      coverId: form.coverId,
      pages,
    },
    currentPage: clampPage(positiveInt(form.currentPage) ?? 0, pages),
    cover: form.cover,
  }
}

export function editionPatch(book: LibraryBook, draft: BookDraft): BookOverride {
  const patch: BookOverride = {}
  if (draft.title !== book.title) patch.title = draft.title
  if (draft.author !== book.author) patch.author = draft.author
  if (draft.isbn !== book.isbn) patch.isbn = draft.isbn
  if (draft.isbn13 !== book.isbn13) patch.isbn13 = draft.isbn13
  if (draft.coverId !== book.coverId) patch.coverId = draft.coverId
  if (draft.pages !== book.pages) patch.pages = draft.pages
  return patch
}
