import { describe, expect, it } from 'vitest'
import csv from '../data/goodreads.csv?raw'
import { parseGoodreadsCsv, shortTitle } from './goodreads'

const books = parseGoodreadsCsv(csv)
const byId = (id: string) => books.find((book) => book.id === id)!

describe('parseGoodreadsCsv', () => {
  it('reads every row of the export', () => {
    expect(books).toHaveLength(36)
    expect(books.filter((book) => book.shelf === 'currently-reading')).toHaveLength(5)
  })

  it('normalizes Goodreads quirks', () => {
    expect(byId('30659')).toMatchObject({
      title: 'Meditations',
      author: 'Marcus Aurelius',
      isbn: '0140449337',
      isbn13: '9780140449334',
      rating: null,
      pages: 254,
      dateRead: null,
      dateAdded: '2026-09-06',
      shelf: 'currently-reading',
      shelfPosition: 5,
    })
    expect(byId('249534350')).toMatchObject({ isbn: null, isbn13: null, pages: null, rating: 4 })
    expect(byId('84431333').pages).toBeNull()
    expect(byId('40958181').dateRead).toBe('2025-12-28')
    expect(byId('215019484').author).toBe('Alfredo Hernandez Murillo')
  })

  it('handles quoted fields with commas', () => {
    expect(byId('56420157').title).toBe('La biblioteca de la medianoche (Universo de la medianoche, #1)')
    expect(byId('56420157').shortTitle).toBe('La biblioteca de la medianoche')
  })
})

describe('shortTitle', () => {
  it.each([
    ['Empatía. Serie Inteligencia Emocional HBR', 'Empatía'],
    ['Nexus: A Brief History of Information Networks from the Stone Age to AI', 'Nexus'],
    ['Historia del tiempo (Spanish Edition)', 'Historia del tiempo'],
    ['La evolución estelar  ( Un paseo por el cosmos  #21)', 'La evolución estelar'],
    ['Mr. Mercedes', 'Mr. Mercedes'],
    ['1984', '1984'],
  ])('%s → %s', (title, expected) => {
    expect(shortTitle(title)).toBe(expected)
  })
})
