import { describe, expect, it } from 'vitest'
import { CSV_BOOKS, MOCK_PROGRESS } from '../data'
import { applyOverrides, createBook, currentlyReading, isSameBook, progressPercent } from './library'
import { bestRatedAuthors, periodPhrase, periodRange, readingSummary, readingYears } from './stats'

const library = applyOverrides(CSV_BOOKS, MOCK_PROGRESS, {})

describe('library', () => {
  it('lists books in progress by shelf position with mocked pages', () => {
    const reading = currentlyReading(library)
    expect(reading.map((book) => book.shortTitle)).toEqual([
      'Don Quijote de la Mancha',
      'Observadores del cielo en el México antiguo',
      'La Ilíada',
      'Nexus',
      'Meditations',
    ])
    expect(reading[0]).toMatchObject({ currentPage: 412, pages: 1037 })
    expect(progressPercent(reading[0])).toBe(39)
  })

  it('applies saved progress, clamped to the page count', () => {
    const [quijote] = currentlyReading(applyOverrides(CSV_BOOKS, MOCK_PROGRESS, { '41017368': { currentPage: 5000 } }))
    expect(quijote.currentPage).toBe(1037)
    expect(progressPercent(quijote)).toBe(100)
  })

  it('moves finished books out of the reading list', () => {
    const books = applyOverrides(CSV_BOOKS, MOCK_PROGRESS, { '601188': { shelf: 'read', dateRead: '2026-12-08' } })
    expect(currentlyReading(books).map((book) => book.id)).not.toContain('601188')
    expect(books.find((book) => book.id === '601188')).toMatchObject({ shelf: 'read', currentPage: 413 })
  })

  it('appends added books to the reading list with their initial page', () => {
    const book = createBook(
      { id: 'local-1', title: ' Homo deus: breve historia del mañana ', author: '', isbn: null, isbn13: null, coverId: 1, pages: 464 },
      '2026-12-08',
    )
    expect(book).toMatchObject({ shortTitle: 'Homo deus', author: 'Autor desconocido', shelf: 'currently-reading', dateAdded: '2026-12-08' })
    const reading = currentlyReading(applyOverrides([...CSV_BOOKS, book], MOCK_PROGRESS, { 'local-1': { currentPage: 30 } }))
    expect(reading.at(-1)).toMatchObject({ id: 'local-1', currentPage: 30 })
  })

  it('recognizes the same book by ISBN or by title and author', () => {
    const meditations = CSV_BOOKS.find((book) => book.id === '30659')!
    expect(isSameBook(meditations, { title: 'Otra cosa', author: 'Nadie', isbn: null, isbn13: '9780140449334' })).toBe(true)
    expect(isSameBook(meditations, { title: 'MEDITATIONS (Penguin Classics)', author: 'marcus aurelius', isbn: null, isbn13: null })).toBe(true)
    expect(isSameBook(meditations, { title: 'Meditations', author: 'René Descartes', isbn: null, isbn13: null })).toBe(false)
    const camus = { title: 'El mito de Sísifo', author: 'Albert Camus', isbn: null, isbn13: null }
    expect(isSameBook(camus, { ...camus, title: 'El mito de Sisifo', author: 'Albert Camús' })).toBe(true)
  })
})

describe('readingSummary', () => {
  it('falls back to the date added when the read date is missing', () => {
    expect(readingYears(library)).toEqual([2026, 2025, 2024, 2023])
  })

  it('summarizes 2026', () => {
    const year = readingSummary(library, 2026)
    expect(year).toMatchObject({ period: 2026, from: 2026, to: 2026, pages: 260 })
    expect(year.books.map((book) => book.shortTitle)).toEqual(['El mito de Sísifo', 'Empatía', 'Saber escuchar'])
    expect(year.topAuthor).toEqual({ name: 'Harvard Business Review', count: 2, averageRating: 4 })
    expect(year.highlight?.shortTitle).toBe('Empatía')
  })

  it('summarizes 2025 with the most recent read first', () => {
    const year = readingSummary(library, 2025)
    expect(year.books).toHaveLength(8)
    expect(year.books[0].shortTitle).toBe('Historia del tiempo')
    expect(year.pages).toBe(1972)
    expect(year.topAuthor).toEqual({ name: 'Stephen W. Hawking', count: 2, averageRating: 5 })
    expect(year.highlight?.shortTitle).toBe('Historia del tiempo')
  })

  it('summarizes every year since the first read', () => {
    const all = readingSummary(library, 'all')
    expect(all).toMatchObject({ period: 'all', from: 2023, to: 2026, pages: 5986 })
    expect(all.books).toHaveLength(31)
    expect(all.authors).toHaveLength(25)
    expect(all.authors.slice(0, 5).map((author) => [author.name, author.count])).toEqual([
      ['RBA', 3],
      ['Stephen W. Hawking', 2],
      ['Albert Camus', 2],
      ['Harvard Business Review', 2],
      ['Matt Haig', 2],
    ])
    expect(all.topAuthor?.name).toBe('RBA')
  })

  it('counts books finished in the app', () => {
    const books = applyOverrides(CSV_BOOKS, MOCK_PROGRESS, { '601188': { shelf: 'read', dateRead: '2026-12-08' } })
    const year = readingSummary(books, 2026)
    expect(year.books[0].shortTitle).toBe('La Ilíada')
    expect(year.pages).toBe(260 + 413)
  })

  it('returns an empty summary for periods without reads', () => {
    expect(readingSummary(library, 2019)).toMatchObject({ from: 2019, to: 2019, books: [], pages: 0, authors: [], topAuthor: null, highlight: null })
    expect(readingSummary([], 'all', 2026)).toMatchObject({ from: 2026, to: 2026, books: [], authors: [] })
  })

  it('describes the period', () => {
    expect(periodPhrase(readingSummary(library, 2025))).toBe('en 2025')
    expect(periodPhrase(readingSummary(library, 'all'))).toBe('desde 2023')
    expect(periodRange(readingSummary(library, 'all'))).toBe('2023–2026')
    expect(periodRange(readingSummary(library, 2025))).toBe('2025')
  })
})

describe('bestRatedAuthors', () => {
  it('ranks authors with two or more books by average rating', () => {
    const ranking = bestRatedAuthors(readingSummary(library, 'all').authors)
    expect(ranking.map((author) => [author.name, author.averageRating])).toEqual([
      ['Stephen W. Hawking', 5],
      ['Albert Camus', 4],
      ['Harvard Business Review', 4],
      ['Matt Haig', 3],
      ['RBA', 7 / 3],
    ])
  })

  it('skips unrated authors and breaks ties by books read', () => {
    const ranking = bestRatedAuthors([
      { name: 'A', count: 2, averageRating: 4 },
      { name: 'B', count: 5, averageRating: null },
      { name: 'C', count: 1, averageRating: 5 },
      { name: 'D', count: 3, averageRating: 4 },
    ])
    expect(ranking.map((author) => author.name)).toEqual(['D', 'A'])
  })
})
