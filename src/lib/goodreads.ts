import Papa from 'papaparse'
import type { Book, Shelf } from './types'

type Row = Record<string, string | undefined>

const SHELVES: readonly Shelf[] = ['read', 'currently-reading', 'to-read']

function text(value: string | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function positiveInt(value: string | undefined): number | null {
  const n = Number.parseInt(value ?? '', 10)
  return Number.isFinite(n) && n > 0 ? n : null
}

function isbn(value: string | undefined): string | null {
  return text(value?.replace(/^="?|"$/g, ''))
}

function rating(value: string | undefined): number | null {
  const n = Number.parseFloat(value ?? '')
  return n >= 1 && n <= 5 ? n : null
}

function date(value: string | undefined): string | null {
  const iso = text(value)?.replaceAll('/', '-')
  return iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : null
}

function authorName(value: string | undefined): string {
  const name = text(value) ?? 'Autor desconocido'
  const lastFirst = name.match(/^([^,]+),\s*([^,]+?),?$/)
  return lastFirst ? `${lastFirst[2]} ${lastFirst[1]}` : name
}

function shelfPosition(positions: string | undefined, shelf: Shelf): number | null {
  for (const entry of (positions ?? '').split(',')) {
    const match = entry.trim().match(/^(.+) \(#(\d+)\)$/)
    if (match?.[1] === shelf) return Number(match[2])
  }
  return null
}

export function shortTitle(title: string): string {
  const base = title.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim()
  return base.split(/:\s|(?<=\p{L}{4,})\.\s/u)[0].trim() || base || title
}

function toBook(row: Row): Book {
  const title = text(row.Title) ?? ''
  const shelf = SHELVES.find((s) => s === text(row['Exclusive Shelf'])) ?? 'to-read'
  return {
    id: text(row['Book Id']) ?? '',
    title,
    shortTitle: shortTitle(title),
    author: authorName(row.Author),
    isbn: isbn(row.ISBN),
    isbn13: isbn(row.ISBN13),
    coverId: null,
    rating: rating(row['My Rating']),
    pages: positiveInt(row['Number of Pages']),
    dateRead: date(row['Date Read']),
    dateAdded: date(row['Date Added']),
    shelf,
    shelfPosition: shelfPosition(row['Bookshelves with positions'], shelf),
  }
}

export function readGoodreadsLibrary(csv: string): { books: Book[]; toRead: number } {
  const all = parseGoodreadsCsv(csv)
  const books = all.filter((book) => book.shelf !== 'to-read')
  return { books, toRead: all.length - books.length }
}

export function parseGoodreadsCsv(csv: string): Book[] {
  const { data } = Papa.parse<Row>(csv, { header: true, skipEmptyLines: true })
  return data.map(toBook).filter((book) => book.id && book.title)
}
