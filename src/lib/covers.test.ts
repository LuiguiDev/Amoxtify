import { describe, expect, it } from 'vitest'
import { coverColors, coverColorsFor, openLibraryAuthorPhotoUrl, openLibraryCoverUrl } from './covers'

describe('cover colors', () => {
  it('is stable per book', () => {
    expect(coverColors('41017368')).toEqual(coverColors('41017368'))
    expect(coverColors('41017368').background).toBe('#C9A66B')
  })

  it('never repeats a color next to the previous cover', () => {
    const ids = ['249534350', '40186482', '50980196', '41017368', '6483124', '601188']
    const colors = ids.map((id) => coverColorsFor(ids).get(id)!.background)
    colors.slice(1).forEach((color, i) => expect(color).not.toBe(colors[i]))
  })
})

describe('openLibraryCoverUrl', () => {
  it('prefers the cover id over the ISBN', () => {
    expect(openLibraryCoverUrl({ coverId: 12631015, isbn: '8499926711', isbn13: null }, 'M')).toBe('https://covers.openlibrary.org/b/id/12631015-M.jpg')
    expect(openLibraryCoverUrl({ coverId: null, isbn: '0140449337', isbn13: '9780140449334' })).toBe(
      'https://covers.openlibrary.org/b/isbn/9780140449334-L.jpg?default=false',
    )
    expect(openLibraryCoverUrl({ coverId: null, isbn: null, isbn13: null })).toBeNull()
  })
})

describe('openLibraryAuthorPhotoUrl', () => {
  it('asks for a 404 instead of a blank image when the author has no photo', () => {
    expect(openLibraryAuthorPhotoUrl('OL124171A')).toBe('https://covers.openlibrary.org/a/olid/OL124171A-M.jpg?default=false')
    expect(openLibraryAuthorPhotoUrl('OL124171A', 'L')).toBe('https://covers.openlibrary.org/a/olid/OL124171A-L.jpg?default=false')
  })
})
