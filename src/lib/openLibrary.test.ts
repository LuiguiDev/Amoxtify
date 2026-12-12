import { describe, expect, it } from 'vitest'
import { authorSearchUrl, parseAuthorResponse, parseSearchResponse, searchUrl } from './openLibrary'

const response = {
  numFound: 4,
  docs: [
    {
      key: '/works/OL17641518W',
      title: 'ההיסטוריה של המחר',
      author_name: ['Yuval Noah Harari'],
      cover_i: 7914168,
      first_publish_year: 2015,
      number_of_pages_median: 464,
      editions: {
        docs: [{ key: '/books/OL26483361M', title: 'Homo deus : breve historia del mañana ', cover_i: 12631015, isbn: ['9788499926711', '8499926711'] }],
      },
    },
    {
      key: '/works/OL45941056W',
      title: 'El mito de Sísifo',
      author_name: ['Albert Camus'],
      cover_i: 15249764,
      first_publish_year: 2023,
      editions: { docs: [{ key: '/books/OL62501792M', title: 'El mito de Sísifo', isbn: ['9786073826334'] }] },
    },
    { key: '/works/OL1W', title: 'Sin edición' },
    { key: '/works/OL2W', title: '   ', author_name: ['Nadie'] },
    {
      key: '/works/OL3W',
      title: 'Duplicado',
      editions: { docs: [{ key: '/books/OL62501792M', title: 'El mito de Sísifo' }] },
    },
  ],
}

describe('searchUrl', () => {
  it('asks for Spanish editions with only the fields we use', () => {
    const url = new URL(searchUrl('  cien años de soledad '))
    expect(url.origin + url.pathname).toBe('https://openlibrary.org/search.json')
    expect(url.searchParams.get('q')).toBe('cien años de soledad')
    expect(url.searchParams.get('lang')).toBe('es')
    expect(url.searchParams.get('fields')).toContain('editions.isbn')
  })
})

describe('parseSearchResponse', () => {
  const candidates = parseSearchResponse(response)

  it('prefers the matched edition over the work', () => {
    expect(candidates[0]).toEqual({
      key: '/books/OL26483361M',
      title: 'Homo deus: breve historia del mañana',
      author: 'Yuval Noah Harari',
      isbn: '8499926711',
      isbn13: '9788499926711',
      coverId: 12631015,
      pages: 464,
      year: 2015,
    })
  })

  it('falls back to the work data', () => {
    expect(candidates[1]).toMatchObject({ coverId: 15249764, isbn: null, isbn13: '9786073826334', pages: null })
    expect(candidates[2]).toMatchObject({ key: '/works/OL1W', author: 'Autor desconocido', coverId: null, year: null })
  })

  it('writes Cyrillic author names in Latin script', () => {
    const [candidate] = parseSearchResponse({ docs: [{ key: '/works/OL166894W', title: 'Белые ночи', author_name: ['Фёдор Достоевский'] }] })
    expect(candidate.author).toBe('Fiodor Dostoyevski')
  })

  it('drops untitled and duplicated results', () => {
    expect(candidates.map((candidate) => candidate.key)).toEqual(['/books/OL26483361M', '/books/OL62501792M', '/works/OL1W'])
  })

  it('tolerates unexpected payloads', () => {
    expect(parseSearchResponse(null)).toEqual([])
    expect(parseSearchResponse({ error: 'boom' })).toEqual([])
  })
})

describe('authorSearchUrl', () => {
  it('searches authors asking only for the fields we use', () => {
    const url = new URL(authorSearchUrl(' Albert Camus '))
    expect(url.origin + url.pathname).toBe('https://openlibrary.org/search/authors.json')
    expect(url.searchParams.get('q')).toBe('Albert Camus')
    expect(url.searchParams.get('fields')).toBe('key,name,work_count')
  })
})

describe('parseAuthorResponse', () => {
  it('picks the author with the most works, which is the one with a photo', () => {
    const response = {
      numFound: 2,
      docs: [
        { key: 'OL16264378A', name: 'Stephen W. Hawking', work_count: 1 },
        { key: 'OL2675573A', name: 'Stephen Hawking', work_count: 89 },
      ],
    }
    expect(parseAuthorResponse(response, 'Stephen W. Hawking')).toBe('OL2675573A')
  })

  it('ignores co-authors and other people matched by the search', () => {
    const response = {
      docs: [
        { key: 'OL224907A', name: 'Daniel Goleman', work_count: 281 },
        { key: 'OL9913509A', name: 'Sinem Sultan Gul Daniel Goleman', work_count: 1 },
        { key: 'OL2886A', name: 'His Holiness Tenzin Gyatso the XIV Dalai Lama', work_count: 818 },
      ],
    }
    expect(parseAuthorResponse(response, 'Daniel Goleman')).toBe('OL224907A')
    expect(parseAuthorResponse({ docs: [{ key: 'OL3399460A', name: 'HBR', work_count: 669 }] }, 'Harvard Business Review')).toBeNull()
  })

  it('matches names regardless of accents, case, fuller names and transliteration', () => {
    expect(parseAuthorResponse({ docs: [{ key: 'OL8931514A', name: 'David Galadí-Enríquez' }] }, 'David Galadi- Enríquez')).toBe('OL8931514A')
    expect(parseAuthorResponse({ docs: [{ key: 'OL26273A', name: 'Don Miguel Ruiz', work_count: 96 }] }, 'Miguel Ruiz')).toBe('OL26273A')
    expect(parseAuthorResponse({ docs: [{ key: 'OL22242A', name: 'Фёдор Достоевский', work_count: 2875 }] }, 'Fiódor Dostoyevski')).toBe('OL22242A')
  })

  it('accepts full author keys and docs without a work count', () => {
    expect(parseAuthorResponse({ docs: [{ key: '/authors/OL124171A', name: 'Albert Camus' }, { name: 'Albert Camus', work_count: 500 }] }, 'Albert Camus')).toBe('OL124171A')
  })

  it('returns null when there are no authors', () => {
    expect(parseAuthorResponse({ numFound: 0, docs: [] }, 'Albert Camus')).toBeNull()
    expect(parseAuthorResponse(null, 'Albert Camus')).toBeNull()
  })
})
