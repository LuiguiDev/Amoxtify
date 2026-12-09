import { describe, expect, it } from 'vitest'
import { CSV_BOOKS, MOCK_PROGRESS } from '../data'
import { applyOverrides, currentlyReading, progressPercent } from './library'
import { readingYears, yearInBooks } from './stats'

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
})

describe('yearInBooks', () => {
  it('falls back to the date added when the read date is missing', () => {
    expect(readingYears(library)).toEqual([2026, 2025, 2024, 2023])
  })

  it('summarizes 2026', () => {
    const year = yearInBooks(library, 2026)
    expect(year.books.map((book) => book.shortTitle)).toEqual(['El mito de Sísifo', 'Empatía', 'Saber escuchar'])
    expect(year.pages).toBe(260)
    expect(year.topAuthor).toEqual({ name: 'Harvard Business Review', count: 2, averageRating: 4 })
    expect(year.highlight?.shortTitle).toBe('Empatía')
  })

  it('summarizes 2025 with the most recent read first', () => {
    const year = yearInBooks(library, 2025)
    expect(year.books).toHaveLength(8)
    expect(year.books[0].shortTitle).toBe('Historia del tiempo')
    expect(year.pages).toBe(1972)
    expect(year.topAuthor).toEqual({ name: 'Stephen W. Hawking', count: 2, averageRating: 5 })
    expect(year.highlight?.shortTitle).toBe('Historia del tiempo')
  })

  it('counts books finished in the app', () => {
    const books = applyOverrides(CSV_BOOKS, MOCK_PROGRESS, { '601188': { shelf: 'read', dateRead: '2026-12-08' } })
    const year = yearInBooks(books, 2026)
    expect(year.books[0].shortTitle).toBe('La Ilíada')
    expect(year.pages).toBe(260 + 413)
  })

  it('returns an empty summary for years without reads', () => {
    expect(yearInBooks(library, 2019)).toMatchObject({ books: [], pages: 0, topAuthor: null, highlight: null })
  })
})
