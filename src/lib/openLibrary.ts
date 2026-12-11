import { normalize } from './library'
import type { BookCandidate } from './types'

const SEARCH_URL = 'https://openlibrary.org/search.json'
const AUTHOR_SEARCH_URL = 'https://openlibrary.org/search/authors.json'

const FIELDS = [
  'key',
  'title',
  'author_name',
  'cover_i',
  'first_publish_year',
  'number_of_pages_median',
  'editions',
  'editions.key',
  'editions.title',
  'editions.isbn',
  'editions.cover_i',
]

interface Edition {
  key?: string
  title?: string
  isbn?: string[]
  cover_i?: number
}

interface AuthorDoc {
  key?: string
  name?: string
  work_count?: number
}

interface Work extends Edition {
  author_name?: string[]
  first_publish_year?: number
  number_of_pages_median?: number
  editions?: { docs?: Edition[] }
}

export const MIN_QUERY_LENGTH = 3

export function searchUrl(query: string, limit = 10): string {
  const params = new URLSearchParams({ q: query.trim(), lang: 'es', limit: String(limit), fields: FIELDS.join(',') })
  return `${SEARCH_URL}?${params}`
}

const cleanTitle = (title: string) => title.replace(/\s+([:;,.])/g, '$1').replace(/\s+/g, ' ').trim()

const positive = (n: number | undefined) => (n && n > 0 ? n : null)

function toCandidate(work: Work): BookCandidate | null {
  const edition = work.editions?.docs?.[0]
  const key = edition?.key ?? work.key
  const title = cleanTitle(edition?.title ?? work.title ?? '')
  if (!key || !title) return null
  const isbns = edition?.isbn ?? []
  return {
    key,
    title,
    author: work.author_name?.[0]?.trim() || 'Autor desconocido',
    isbn: isbns.find((isbn) => isbn.length === 10) ?? null,
    isbn13: isbns.find((isbn) => isbn.length === 13) ?? null,
    coverId: positive(edition?.cover_i ?? work.cover_i),
    pages: positive(work.number_of_pages_median),
    year: positive(work.first_publish_year),
  }
}

export function parseSearchResponse(data: unknown): BookCandidate[] {
  const works = (data as { docs?: Work[] } | null)?.docs ?? []
  const candidates = works.flatMap((work) => toCandidate(work) ?? [])
  return candidates.filter((candidate, i) => candidates.findIndex((other) => other.key === candidate.key) === i)
}

export async function searchBooks(query: string, signal?: AbortSignal): Promise<BookCandidate[]> {
  const response = await fetch(searchUrl(query), { signal })
  if (!response.ok) throw new Error(`Open Library respondió ${response.status}`)
  return parseSearchResponse(await response.json())
}

export function authorSearchUrl(name: string, limit = 10): string {
  const params = new URLSearchParams({ q: name.trim(), limit: String(limit), fields: 'key,name,work_count' })
  return `${AUTHOR_SEARCH_URL}?${params}`
}

const nameTokens = (name: string) => new Set(normalize(name).split(' ').filter(Boolean))

function sameAuthor(a: string, b: string): boolean {
  const [x, y] = [nameTokens(a), nameTokens(b)]
  const within = (small: Set<string>, big: Set<string>) => small.size > 0 && [...small].every((token) => big.has(token))
  return within(x, y) || within(y, x)
}

export function parseAuthorResponse(data: unknown, name: string): string | null {
  const docs = ((data as { docs?: AuthorDoc[] } | null)?.docs ?? []).filter((doc) => doc.key && doc.name && sameAuthor(doc.name, name))
  const works = (doc: AuthorDoc) => doc.work_count ?? 0
  const best = docs.reduce<AuthorDoc | null>((top, doc) => (!top || works(doc) > works(top) ? doc : top), null)
  return best?.key?.replace(/^\/authors\//, '') ?? null
}

export async function findAuthorKey(name: string, signal?: AbortSignal): Promise<string | null> {
  const response = await fetch(authorSearchUrl(name), { signal })
  if (!response.ok) throw new Error(`Open Library respondió ${response.status}`)
  return parseAuthorResponse(await response.json(), name)
}
