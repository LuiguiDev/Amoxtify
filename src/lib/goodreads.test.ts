import { describe, expect, it } from 'vitest'
import { parseGoodreadsCsv, readGoodreadsLibrary, shortTitle } from './goodreads'

const csv = `Book Id,Title,Author,Author l-f,ISBN,ISBN13,My Rating,Number of Pages,Date Read,Date Added,Bookshelves,Bookshelves with positions,Exclusive Shelf
1,Emma,Jane Austen,"Austen, Jane","=""0141439580""","=""9780141439587""",0,250,,2026/09/06,currently-reading,currently-reading (#5),currently-reading
2,Edipo rey,Sófocles,"Sófocles, Sófocles","=""""","=""""",4.0,,,2023/08/15,,,read
3,Antígona,Sófocles,"Sófocles, Sófocles",,,2.0,0,2025/12/28,2025/12/12,,,read
4,Drácula,"Stoker, Bram","Bram, Stoker,",,,5.0,400,,2024/09/19,,,read
5,"La máquina del tiempo (Clásicos de la ciencia ficción, #1)",H. G. Wells,"Wells, H. G.",,,3.0,130,2025/11/21,2025/12/23,,,read
6,Walden,Henry David Thoreau,"Thoreau, Henry David",,,0,300,,2026/01/02,to-read,to-read (#1),to-read
,Sin identificador,Nadie,,,,0,,,,,,read
`
const books = parseGoodreadsCsv(csv)
const byId = (id: string) => books.find((book) => book.id === id)!

describe('parseGoodreadsCsv', () => {
  it('reads every row of the export that identifies a book', () => {
    expect(books.map((book) => [book.id, book.shelf])).toEqual([
      ['1', 'currently-reading'],
      ['2', 'read'],
      ['3', 'read'],
      ['4', 'read'],
      ['5', 'read'],
      ['6', 'to-read'],
    ])
  })

  it('normalizes Goodreads quirks', () => {
    expect(byId('1')).toMatchObject({
      title: 'Emma',
      author: 'Jane Austen',
      isbn: '0141439580',
      isbn13: '9780141439587',
      rating: null,
      pages: 250,
      dateRead: null,
      dateAdded: '2026-09-06',
      shelfPosition: 5,
    })
    expect(byId('2')).toMatchObject({ isbn: null, isbn13: null, pages: null, rating: 4 })
    expect(byId('3')).toMatchObject({ pages: null, dateRead: '2025-12-28' })
    expect(byId('4').author).toBe('Bram Stoker')
  })

  it('handles quoted fields with commas', () => {
    expect(byId('5').title).toBe('La máquina del tiempo (Clásicos de la ciencia ficción, #1)')
    expect(byId('5').shortTitle).toBe('La máquina del tiempo')
  })
})

describe('readGoodreadsLibrary', () => {
  it('takes the books read or in progress and counts the ones left out', () => {
    const library = readGoodreadsLibrary(csv)
    expect(library.books.map((book) => book.id)).toEqual(['1', '2', '3', '4', '5'])
    expect(library.toRead).toBe(1)
  })

  it.each(['', 'Título,Autor\nEmma,Jane Austen', '{"version":1}'])('finds no books in a file that is not a Goodreads export: %j', (text) => {
    expect(readGoodreadsLibrary(text)).toEqual({ books: [], toRead: 0 })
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
