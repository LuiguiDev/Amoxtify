import { normalize } from './library'
import type { LibraryBook, Profile } from './types'

export const MAX_FAVORITES = 4

export const MAX_NAME_LENGTH = 30

export const EMPTY_PROFILE: Profile = { name: '', handle: '', photo: null }

export type FavoriteSlots = (string | null)[]

export function favoriteSlots(ids: string[]): FavoriteSlots {
  return Array.from({ length: MAX_FAVORITES }, (_, index) => ids[index] ?? null)
}

export function toggleFavorite(slots: FavoriteSlots, id: string): FavoriteSlots {
  const chosen = slots.includes(id)
  const target = slots.indexOf(chosen ? id : null)
  return slots.map((slot, index) => (index !== target ? slot : chosen ? null : id))
}

export function favoriteBooks(books: LibraryBook[], ids: string[]): LibraryBook[] {
  return ids.flatMap((id) => books.find((book) => book.id === id) ?? []).slice(0, MAX_FAVORITES)
}

export function matchesQuery(book: Pick<LibraryBook, 'title' | 'author'>, query: string): boolean {
  const text = normalize(`${book.title} ${book.author}`)
  return normalize(query).split(' ').every((word) => text.includes(word))
}

export function toHandle(value: string): string {
  const name = value.replace(/\s+/g, '').replace(/^@+/, '')
  return name && `@${name}`
}
