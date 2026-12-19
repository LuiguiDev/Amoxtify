import { describe, expect, it } from 'vitest'
import { readingSpan } from './library'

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
