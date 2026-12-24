import { describe, expect, it } from 'vitest'
import { filterFinished } from './readSearch'
import type { LibraryBook } from './types'

const sisyphus = { id: '1', title: 'El mito de Sísifo', author: 'Albert Camus' } as LibraryBook
const quixote = { id: '2', title: 'Don Quijote', author: 'Miguel de Cervantes' } as LibraryBook
const plague = { id: '3', title: 'La peste', author: 'Albert Camus' } as LibraryBook
const groups = [
  { year: 2026, books: [sisyphus, quixote] },
  { year: 2024, books: [plague] },
]

describe('filterFinished', () => {
  it('finds titles and authors ignoring case and accents', () => {
    expect(filterFinished(groups, 'SISIFO', 'all')).toEqual([{ year: 2026, books: [sisyphus] }])
    expect(filterFinished(groups, 'camus', 'all')).toEqual([
      { year: 2026, books: [sisyphus] },
      { year: 2024, books: [plague] },
    ])
  })

  it('restricts results to the selected year, with or without a query', () => {
    expect(filterFinished(groups, '', 2026)).toEqual([groups[0]])
    expect(filterFinished(groups, 'camus', 2026)).toEqual([{ year: 2026, books: [sisyphus] }])
  })

  it('restores the original groups when the filters are clear', () => {
    expect(filterFinished(groups, '  ', 'all')).toEqual(groups)
  })

  it('returns no groups for an empty shelf, an unavailable year, or an unmatched query', () => {
    expect(filterFinished([], '', 'all')).toEqual([])
    expect(filterFinished(groups, '', 2020)).toEqual([])
    expect(filterFinished(groups, 'quijote', 2024)).toEqual([])
  })
})
