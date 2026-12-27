import { describe, expect, it } from 'vitest'
import { applyOverrides, asFinished, createBook, readingSpan, sortByLatestProgress } from './library'

describe('sortByLatestProgress', () => {
  it('orders books by their latest progress date rather than start date or page', () => {
    const olderProgress = { dateAdded: '2026-11-15', history: [{ date: '2026-11-20', page: 200 }] }
    const newerProgress = {
      dateAdded: '2026-10-01',
      history: [
        { date: '2026-10-03', page: 10 },
        { date: '2026-12-01', page: 50 },
      ],
    }
    const books = [olderProgress, newerProgress]

    expect(sortByLatestProgress(books)).toEqual([newerProgress, olderProgress])
    expect(books).toEqual([olderProgress, newerProgress])
  })

  it('puts books without progress last, newest start date first and missing dates last', () => {
    const missingStart = { dateAdded: null, history: [] }
    const newerStart = { dateAdded: '2026-12-18', history: [] }
    const olderStart = { dateAdded: '2026-12-01', history: [] }
    const hasProgress = { dateAdded: null, history: [{ date: '2026-11-20', page: 0 }] }

    expect(sortByLatestProgress([missingStart, olderStart, newerStart, hasProgress])).toEqual([
      hasProgress,
      newerStart,
      olderStart,
      missingStart,
    ])
  })

  it('preserves the existing order for ties in progress dates and start dates', () => {
    const olderStart = { dateAdded: '2026-10-01', history: [{ date: '2026-12-01', page: 20 }] }
    const newerStart = { dateAdded: '2026-11-01', history: [{ date: '2026-12-01', page: 10 }] }
    const firstUnstarted = { id: 'first', dateAdded: '2026-11-01', history: [] }
    const secondUnstarted = { id: 'second', dateAdded: '2026-11-01', history: [] }

    expect(sortByLatestProgress([olderStart, newerStart])).toEqual([olderStart, newerStart])
    expect(sortByLatestProgress([firstUnstarted, secondUnstarted])).toEqual([firstUnstarted, secondUnstarted])
  })

  it('returns an empty list when there are no books', () => {
    expect(sortByLatestProgress([])).toEqual([])
  })
})

describe('readingSpan', () => {
  it('starts at the first progress entry and counts the days until the finish', () => {
    const history = [
      { date: '2026-11-14', page: 20 },
      { date: '2026-12-01', page: 90 },
    ]
    expect(readingSpan({ history, dateAdded: '2026-11-10', dateRead: '2026-12-20' })).toEqual({ start: '2026-11-14', end: '2026-12-20', days: 36 })
  })

  it('falls back to the date the book was added', () => {
    expect(readingSpan({ history: [], dateAdded: '2026-12-01', dateRead: '2026-12-03' })).toMatchObject({ start: '2026-12-01', days: 2 })
  })

  it('counts a book finished the day it was started as one day', () => {
    expect(readingSpan({ history: [], dateAdded: '2026-12-20', dateRead: '2026-12-20' }).days).toBe(1)
  })

  it('has no start when the dates are unknown, partial or out of order', () => {
    expect(readingSpan({ history: [], dateAdded: null, dateRead: '2026-12-20' })).toEqual({ start: null, end: '2026-12-20', days: null })
    expect(readingSpan({ history: [], dateAdded: '2026-11-01', dateRead: '2026-12' }).start).toBeNull()
    expect(readingSpan({ history: [], dateAdded: '2027-01-01', dateRead: '2026-12-20' }).start).toBeNull()
  })

  it('uses today when the book has no finish date yet', () => {
    expect(readingSpan({ history: [], dateAdded: '2026-12-10', dateRead: null }, '2026-12-18')).toEqual({ start: '2026-12-10', end: '2026-12-18', days: 8 })
  })
})

describe('readingSpan with a given start', () => {
  it('prefers the start the reader gave over the progress history', () => {
    const history = [{ date: '2026-11-14', page: 20 }]
    expect(readingSpan({ history, dateAdded: '2026-11-10', dateRead: '2026-12-20', dateStarted: '2026-12-10' })).toEqual({ start: '2026-12-10', end: '2026-12-20', days: 10 })
  })

  it('keeps a start without day or month, without counting days', () => {
    expect(readingSpan({ history: [], dateAdded: '2026-12-26', dateRead: '2024-03', dateStarted: '2023' })).toEqual({ start: '2023', end: '2024-03', days: null })
    expect(readingSpan({ history: [], dateAdded: '2026-12-26', dateRead: '2024', dateStarted: '2024-02-01' })).toMatchObject({ start: '2024-02-01', days: null })
  })

  it('has no start when the reader does not remember it or it is after the finish', () => {
    expect(readingSpan({ history: [], dateAdded: '2026-12-20', dateRead: '2026-12-20', dateStarted: null }).start).toBeNull()
    expect(readingSpan({ history: [], dateAdded: null, dateRead: '2024-03', dateStarted: '2024-04' }).start).toBeNull()
  })
})

describe('start of a book that entered the library already read', () => {
  const draft = { id: 'local-1', title: 'Pedro Páramo', author: 'Juan Rulfo', isbn: null, isbn13: null, coverId: null, pages: 124 }

  it('is unknown unless given, instead of the day it was added', () => {
    const added = asFinished(createBook(draft, '2026-12-26'), '2026-12-26', null)
    expect(readingSpan(applyOverrides([added], {})[0]).start).toBeNull()
    expect(readingSpan(applyOverrides([added], { [draft.id]: { dateStarted: '2026-12-01' } })[0])).toMatchObject({ start: '2026-12-01', days: 25 })
    const imported = { ...createBook(draft, '2020-05-02'), shelf: 'read' as const, dateRead: '2020-05-02' }
    expect(readingSpan(applyOverrides([imported], {})[0]).start).toBeNull()
  })

  it('still comes from the day it was added when it was finished in the app', () => {
    const [book] = applyOverrides([createBook(draft, '2026-12-01')], { [draft.id]: { shelf: 'read', dateRead: '2026-12-20' } })
    expect(readingSpan(book)).toMatchObject({ start: '2026-12-01', days: 19 })
    const [cleared] = applyOverrides([createBook(draft, '2026-12-01')], { [draft.id]: { shelf: 'read', dateRead: '2026-12-20', dateStarted: null } })
    expect(readingSpan(cleared).start).toBeNull()
  })
})
