import { describe, expect, it } from 'vitest'
import { favoriteBooks, favoriteSlots, matchesQuery, MAX_FAVORITES, toggleFavorite, toHandle } from './profile'
import type { LibraryBook } from './types'

const book = (id: string, title = id, author = 'Autor') => ({ id, title, author }) as LibraryBook

describe('favorite slots', () => {
  it('always shows four slots, filled in order', () => {
    expect(MAX_FAVORITES).toBe(4)
    expect(favoriteSlots([])).toEqual([null, null, null, null])
    expect(favoriteSlots(['a', 'b'])).toEqual(['a', 'b', null, null])
    expect(favoriteSlots(['a', 'b', 'c', 'd', 'e'])).toEqual(['a', 'b', 'c', 'd'])
  })

  it('adds to the first free slot and leaves a gap when removing, so a favorite can be replaced in place', () => {
    const slots = favoriteSlots(['a', 'b', 'c'])
    const removed = toggleFavorite(slots, 'b')
    expect(removed).toEqual(['a', null, 'c', null])
    expect(toggleFavorite(removed, 'z')).toEqual(['a', 'z', 'c', null])
  })

  it('ignores new favorites when every slot is taken', () => {
    const slots = favoriteSlots(['a', 'b', 'c', 'd'])
    expect(toggleFavorite(slots, 'e')).toEqual(slots)
    expect(toggleFavorite(slots, 'd')).toEqual(['a', 'b', 'c', null])
  })
})

describe('favoriteBooks', () => {
  it('keeps the chosen order and skips books that are no longer in the library', () => {
    const books = [book('a'), book('b'), book('c')]
    expect(favoriteBooks(books, ['c', 'gone', 'a'])).toEqual([books[2], books[0]])
  })
})

describe('matchesQuery', () => {
  const sisyphus = book('1', 'El mito de Sísifo', 'Albert Camus')

  it('finds words of the title and author in any order, ignoring accents', () => {
    expect(matchesQuery(sisyphus, 'camus sisifo')).toBe(true)
    expect(matchesQuery(sisyphus, 'MITO')).toBe(true)
    expect(matchesQuery(sisyphus, 'camus peste')).toBe(false)
  })

  it('matches everything while the query is blank', () => {
    expect(matchesQuery(sisyphus, '  ')).toBe(true)
  })
})

describe('toHandle', () => {
  it('writes exactly one @ and no spaces', () => {
    expect(toHandle('luigui._')).toBe('@luigui._')
    expect(toHandle(' @@luigui ._ ')).toBe('@luigui._')
  })

  it('can be left empty', () => {
    expect(toHandle(' @ ')).toBe('')
  })
})
