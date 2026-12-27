import { describe, expect, it } from 'vitest'
import { applyOverrides, asFinished, createBook, currentlyReading, fromPartialDate, isSameBook, progressPercent, toPartialDate, withEntry } from './library'
import { bestRatedAuthors, finishedByYear, pagesRead, periodPhrase, periodRange, readingSummary, readingYears, yearlyTotals, type Period } from './stats'
import { EMMA, ILIADA, QUIJOTE, TEST_BOOKS, TEST_HISTORY, WALDEN } from './testLibrary'
import type { Book, BookOverride, LibraryBook, Overrides, ProgressEntry, ProgressLog } from './types'

const libraryWith = (overrides: Overrides, history: ProgressLog = {}, added: Book[] = []) =>
  applyOverrides([...TEST_BOOKS, ...added], overrides, {}, { ...TEST_HISTORY, ...history })
const library = libraryWith({})

const byId = (books: LibraryBook[], id: string) => books.find((book) => book.id === id)!

describe('library', () => {
  it('lists books in progress last in, first out', () => {
    const reading = currentlyReading(library)
    expect(reading.map((book) => book.shortTitle)).toEqual([
      'Emma',
      'Walden',
      'La Ilíada',
      'Don Quijote de la Mancha',
    ])
    const quijote = byId(reading, QUIJOTE)
    expect(quijote).toMatchObject({ currentPage: 500, pages: 1037, history: [{ date: '2024-12-31', page: 500 }] })
    expect(progressPercent(quijote)).toBe(48)
  })

  it('applies saved progress, clamped to the page count', () => {
    const quijote = byId(currentlyReading(libraryWith({}, { [QUIJOTE]: [{ date: '2026-12-08', page: 5000 }] })), QUIJOTE)
    expect(quijote.currentPage).toBe(1037)
    expect(progressPercent(quijote)).toBe(100)
  })

  it('dates undated progress at the date added until a saved history replaces it', () => {
    expect(byId(applyOverrides(TEST_BOOKS, {}), WALDEN).history).toEqual([])
    const legacy = { [WALDEN]: { currentPage: 200 } }
    expect(byId(applyOverrides(TEST_BOOKS, legacy), WALDEN).history).toEqual([{ date: '2025-12-12', page: 200 }])
    const saved = applyOverrides(TEST_BOOKS, legacy, {}, {
      [WALDEN]: [
        { date: '2026-12-01', page: 250 },
        { date: '2026-03-01', page: 90 },
      ],
    })
    expect(byId(saved, WALDEN)).toMatchObject({
      currentPage: 250,
      history: [
        { date: '2026-03-01', page: 90 },
        { date: '2026-12-01', page: 250 },
      ],
    })
  })

  it('keeps one history entry per day in date order', () => {
    const history = withEntry(withEntry([{ date: '2024-12-31', page: 500 }], { date: '2020-12-31', page: 12 }), { date: '2024-12-31', page: 510 })
    expect(history).toEqual([
      { date: '2020-12-31', page: 12 },
      { date: '2024-12-31', page: 510 },
    ])
  })

  it('moves finished books out of the reading list', () => {
    const books = libraryWith({ [ILIADA]: { shelf: 'read', dateRead: '2026-12-08' } })
    expect(currentlyReading(books).map((book) => book.id)).not.toContain(ILIADA)
    expect(byId(books, ILIADA)).toMatchObject({ shelf: 'read', currentPage: 400 })
  })

  it('appends added books to the reading list with their initial page', () => {
    const book = createBook(
      { id: 'local-1', title: ' Homo deus: breve historia del mañana ', author: '', isbn: null, isbn13: null, coverId: 1, pages: 464 },
      '2026-12-08',
    )
    expect(book).toMatchObject({ shortTitle: 'Homo deus', author: 'Autor desconocido', shelf: 'currently-reading', dateAdded: '2026-12-08' })
    const reading = currentlyReading(libraryWith({}, { 'local-1': [{ date: '2026-12-08', page: 30 }] }, [book]))
    expect(reading[0]).toMatchObject({ id: 'local-1', currentPage: 30 })
  })

  it('puts the latest book added on the same day first', () => {
    const draft = { author: 'Yuval Noah Harari', isbn: null, isbn13: null, coverId: null, pages: 300 }
    const first = createBook({ ...draft, id: 'local-1', title: 'Sapiens' }, '2026-12-12')
    const second = createBook({ ...draft, id: 'local-2', title: 'Homo deus' }, '2026-12-12')
    const reading = currentlyReading(libraryWith({}, {}, [first, second]))
    expect(reading.slice(0, 3).map((book) => book.id)).toEqual(['local-2', 'local-1', EMMA])
  })

  it('applies edited ratings and hides removed books', () => {
    const books = libraryWith({
      [EMMA]: { rating: 4.5 },
      [ILIADA]: { rating: null },
      [WALDEN]: { removed: true },
    })
    expect(byId(books, EMMA).rating).toBe(4.5)
    expect(byId(books, ILIADA).rating).toBeNull()
    expect(books.some((book) => book.id === WALDEN)).toBe(false)
    expect(books).toHaveLength(TEST_BOOKS.length - 1)
  })

  it('applies edited edition details and clamps progress to the new page count', () => {
    const books = libraryWith({
      [QUIJOTE]: {
        title: 'Don Quijote: edición conmemorativa',
        author: 'Miguel de Cervantes Saavedra',
        isbn: '8467042483',
        isbn13: '9788467042486',
        coverId: 12345,
        pages: 400,
      },
    })
    const quijote = byId(books, QUIJOTE)
    expect(quijote).toMatchObject({
      title: 'Don Quijote: edición conmemorativa',
      shortTitle: 'Don Quijote',
      author: 'Miguel de Cervantes Saavedra',
      isbn: '8467042483',
      isbn13: '9788467042486',
      coverId: 12345,
      pages: 400,
      currentPage: 400,
    })
    expect(progressPercent(quijote)).toBe(100)
  })

  it('lets an added book without pages gain them later', () => {
    const book = createBook({ id: 'local-1', title: 'Homo deus', author: 'Yuval Noah Harari', isbn: null, isbn13: null, coverId: null, pages: null })
    const [edited] = applyOverrides([book], { [book.id]: { pages: 320 } }, {}, { [book.id]: [{ date: '2026-12-08', page: 30 }] })
    expect(edited).toMatchObject({ pages: 320, currentPage: 30 })
    expect(progressPercent(edited)).toBe(9)
  })

  it('splits and joins dates with an optional month and day', () => {
    expect(toPartialDate('2026-11-14')).toEqual({ year: 2026, month: 11, day: 14 })
    expect(toPartialDate('2026-11')).toEqual({ year: 2026, month: 11, day: null })
    expect(toPartialDate('2026')).toEqual({ year: 2026, month: null, day: null })
    expect(toPartialDate(null)).toEqual({ year: null, month: null, day: null })
    expect(fromPartialDate({ year: 2026, month: 3, day: 7 })).toBe('2026-03-07')
    expect(fromPartialDate({ year: 2026, month: 3, day: null })).toBe('2026-03')
    expect(fromPartialDate({ year: 2026, month: null, day: 7 })).toBe('2026')
    expect(fromPartialDate({ year: null, month: 3, day: 7 })).toBeNull()
  })

  it('recognizes the same book by ISBN or by title and author', () => {
    const emma = byId(library, EMMA)
    expect(isSameBook(emma, { title: 'Otra cosa', author: 'Nadie', isbn: null, isbn13: '9780141439587' })).toBe(true)
    expect(isSameBook(emma, { title: 'EMMA (Penguin Classics)', author: 'jane austen', isbn: null, isbn13: null })).toBe(true)
    expect(isSameBook(emma, { title: 'Emma', author: 'René Descartes', isbn: null, isbn13: null })).toBe(false)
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
    expect(year).toMatchObject({ period: 2026, from: 2026, to: 2026, pages: 160 + 60 })
    expect(year.books.map((book) => book.shortTitle)).toEqual(['Otra vuelta de tuerca'])
    expect(year.topAuthor).toEqual({ name: 'Henry James', count: 1, averageRating: 4 })
    expect(year.highlight?.shortTitle).toBe('Otra vuelta de tuerca')
  })

  it('summarizes 2025 with the most recent read first', () => {
    const year = readingSummary(library, 2025)
    expect(year.books.map((book) => book.shortTitle)).toEqual(['La máquina del tiempo', 'El hombre invisible', 'Orgullo y prejuicio'])
    expect(year.pages).toBe(750 + 140)
    expect(year.topAuthor).toEqual({ name: 'H. G. Wells', count: 2, averageRating: 4.5 })
    expect(year.highlight?.shortTitle).toBe('La máquina del tiempo')
  })

  it('summarizes every year since the first read', () => {
    const all = readingSummary(library, 'all')
    expect(all).toMatchObject({ period: 'all', from: 2023, to: 2026, pages: 1810 + 500 + 80 + 140 + 60 })
    expect(all.books).toHaveLength(9)
    expect(all.authors.map((author) => [author.name, author.count])).toEqual([
      ['Sófocles', 3],
      ['H. G. Wells', 2],
      ['Jane Austen', 2],
      ['Henry James', 1],
      ['Bram Stoker', 1],
    ])
    expect(all.topAuthor?.name).toBe('Sófocles')
  })

  it('counts books finished in the app', () => {
    const books = libraryWith({ [ILIADA]: { shelf: 'read', dateRead: '2026-12-08' } })
    const year = readingSummary(books, 2026)
    expect(year.books[0].shortTitle).toBe('La Ilíada')
    expect(year.pages).toBe(160 + 60 + (400 - 80))
  })

  it('counts books added as already read in the year they were finished', () => {
    const draft = { author: 'Emily Brontë', isbn: null, isbn13: null, coverId: null, pages: 350 }
    const heights = asFinished(createBook({ ...draft, id: 'local-1', title: 'Cumbres borrascosas' }, '2026-12-26'), '2021', 4.5)
    const poems = asFinished(createBook({ ...draft, id: 'local-2', title: 'Poemas' }, '2026-12-26'), '2025-12', null)
    const books = libraryWith({}, {}, [heights, poems])
    expect(currentlyReading(books)).toHaveLength(currentlyReading(library).length)
    expect(readingSummary(books, 2021)).toMatchObject({ pages: 350, topAuthor: { name: 'Emily Brontë', count: 1, averageRating: 4.5 } })
    expect(readingSummary(books, 2025).books.map((book) => book.id)).toEqual(['maquina', 'local-2', 'invisible', 'orgullo'])
    expect(readingSummary(books, 2026).pages).toBe(readingSummary(library, 2026).pages)
  })

  it('lists years with pages read even without finished books', () => {
    const books = libraryWith({}, {
      [QUIJOTE]: [
        { date: '2020-12-31', page: 20 },
        { date: '2024-12-31', page: 500 },
      ],
    })
    expect(readingYears(books)).toEqual([2026, 2025, 2024, 2023, 2020])
    expect(readingSummary(books, 2020)).toMatchObject({ books: [], pages: 20, topAuthor: null })
    expect(periodRange(readingSummary(books, 'all'))).toBe('2020–2026')
  })

  it('counts finish dates without a day or month in their year', () => {
    const books = libraryWith({ [ILIADA]: { shelf: 'read', dateRead: '2025' }, [WALDEN]: { shelf: 'read', dateRead: '2025-12' } })
    const year = readingSummary(books, 2025)
    expect(year.books.map((book) => book.id)).toEqual(['maquina', WALDEN, 'invisible', 'orgullo', ILIADA])
    expect(year.pages).toBe(750 + 300 + 400 - 80)
  })

  it('groups finished books by year, most recent first', () => {
    const groups = finishedByYear(library)
    expect(groups.map((group) => [group.year, group.books.length])).toEqual([
      [2026, 1],
      [2025, 3],
      [2024, 2],
      [2023, 3],
    ])
    expect(groups[1].books[0].shortTitle).toBe('La máquina del tiempo')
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

describe('yearlyTotals', () => {
  it('totals the books finished and pages read each year, oldest first', () => {
    expect(yearlyTotals(library)).toEqual([
      { year: 2023, books: 3, pages: 500 },
      { year: 2024, books: 2, pages: 980 },
      { year: 2025, books: 3, pages: 890 },
      { year: 2026, books: 1, pages: 220 },
    ])
    expect(yearlyTotals(library).reduce((sum, year) => sum + year.pages, 0)).toBe(readingSummary(library, 'all').pages)
  })

  it('fills the years without reads between the first and the last one', () => {
    const books = libraryWith({}, { [QUIJOTE]: [{ date: '2020-12-31', page: 20 }] })
    expect(yearlyTotals(books).slice(0, 4)).toEqual([
      { year: 2020, books: 0, pages: 20 },
      { year: 2021, books: 0, pages: 0 },
      { year: 2022, books: 0, pages: 0 },
      { year: 2023, books: 3, pages: 500 },
    ])
    expect(yearlyTotals([])).toEqual([])
  })
})

describe('pagesRead', () => {
  const quijote = (history: ProgressEntry[], override: BookOverride = {}) =>
    byId(libraryWith({ [QUIJOTE]: override }, { [QUIJOTE]: history }), QUIJOTE)
  const pagesBy = (book: LibraryBook, periods: Period[]) => periods.map((period) => pagesRead(book, period))

  it('splits a book across the years it was read', () => {
    const book = quijote([
      { date: '2020-12-31', page: 20 },
      { date: '2024-12-31', page: 500 },
      { date: '2026-12-10', page: 560 },
    ])
    expect(pagesBy(book, [2020, 2021, 2024, 2025, 2026, 'all'])).toEqual([20, 0, 480, 0, 60, 560])
  })

  it('counts the rest of the book in the year it was finished', () => {
    const book = quijote([{ date: '2024-12-31', page: 500 }], { shelf: 'read', dateRead: '2026-12-12' })
    expect(pagesBy(book, [2024, 2025, 2026, 'all'])).toEqual([500, 0, 537, 1037])
  })

  it('counts a finish without a day after the progress of that month', () => {
    const book = quijote([{ date: '2026-11-20', page: 900 }], { shelf: 'read', dateRead: '2026-11' })
    expect(pagesBy(book, [2026, 'all'])).toEqual([1037, 1037])
  })

  it('keeps the recorded pages of a finished book without a page count', () => {
    const book = createBook({ id: 'local-1', title: 'Los neutrinos', author: 'Juan Antonio Caballero', isbn: null, isbn13: null, coverId: null, pages: null }, '2025-11-01')
    const finish = (override: BookOverride, history: ProgressEntry[]) =>
      applyOverrides([book], { [book.id]: { shelf: 'read', dateRead: '2026-03-01', ...override } }, {}, { [book.id]: history })[0]
    const history = [
      { date: '2025-12-20', page: 100 },
      { date: '2026-02-01', page: 250 },
    ]

    const finished = finish({}, history)
    expect(finished.currentPage).toBe(250)
    expect([pagesRead(finished, 2025), pagesRead(finished, 2026), pagesRead(finished, 'all')]).toEqual([100, 150, 250])
    expect(pagesRead(finish({ pages: 300 }, history), 'all')).toBe(300)
    expect(pagesRead(finish({}, []), 'all')).toBe(0)
  })

  it('nets corrections without going negative', () => {
    const book = quijote([
      { date: '2025-06-01', page: 300 },
      { date: '2026-01-15', page: 250 },
    ])
    expect(pagesBy(book, [2025, 2026, 'all'])).toEqual([300, 0, 250])
  })
})

describe('bestRatedAuthors', () => {
  it('ranks authors with two or more books by average rating', () => {
    const ranking = bestRatedAuthors(readingSummary(library, 'all').authors)
    expect(ranking.map((author) => [author.name, author.averageRating])).toEqual([
      ['H. G. Wells', 4.5],
      ['Jane Austen', 4.5],
      ['Sófocles', 7 / 3],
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
