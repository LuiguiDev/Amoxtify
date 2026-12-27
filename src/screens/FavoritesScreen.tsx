import { useMemo, useState } from 'react'
import { BackLink } from '../components/BackLink'
import { BookCover } from '../components/BookCover'
import { PlusIcon } from '../components/PlusIcon'
import { SearchField } from '../components/SearchField'
import { StarIcon } from '../components/StarRating'
import { useApp } from '../hooks/useApp'
import { useBack } from '../hooks/useBack'
import { coverColorsFor } from '../lib/covers'
import { formatRating } from '../lib/format'
import { favoriteSlots, matchesQuery, MAX_FAVORITES, toggleFavorite } from '../lib/profile'
import type { LibraryBook } from '../lib/types'

function BookStatus({ book }: { book: LibraryBook }) {
  if (book.shelf !== 'read') return 'Leyendo'
  if (book.rating === null) return 'Sin calificar'
  return (
    <span className="favorite-rating">
      <StarIcon className="favorite-star" />
      <span className="visually-hidden">Calificación:</span>
      {formatRating(book.rating)}
    </span>
  )
}

export function FavoritesScreen() {
  const { shelf, favorites, saveFavorites } = useApp()
  const back = useBack('/estadisticas')
  const [slots, setSlots] = useState(() => favoriteSlots(favorites.map((book) => book.id)))
  const [query, setQuery] = useState('')
  const [error, setError] = useState(false)
  const colors = useMemo(() => coverColorsFor(shelf.map((book) => book.id)), [shelf])
  const results = shelf.filter((book) => matchesQuery(book, query))
  const full = !slots.includes(null)

  const toggle = (id: string) => setSlots((current) => toggleFavorite(current, id))

  const save = () => {
    try {
      saveFavorites(slots.filter((id) => id !== null))
    } catch {
      return setError(true)
    }
    back()
  }

  return (
    <main className="screen book-screen favorites-screen">
      <BackLink label="Estadísticas" onClick={back} />
      <header className="screen-header">
        <h1 className="display gt gt--light">Favoritos</h1>
        <p className="subtitle" role="status">
          {full ? `Ya elegiste ${MAX_FAVORITES}. Toca una para quitarla.` : `Elige hasta ${MAX_FAVORITES} lecturas.`}
        </p>
      </header>

      <ul className="favorites">
        {slots.map((id, index) => {
          const book = shelf.find((candidate) => candidate.id === id)
          return (
            <li key={index}>
              {book ? (
                <button type="button" className="favorite-slot" aria-label={`Quitar «${book.shortTitle}» de favoritos`} onClick={() => toggle(book.id)}>
                  <BookCover key={book.id} book={book} colors={colors.get(book.id)} size="favorite" photo />
                  <span className="favorite-remove" aria-hidden>
                    <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <path d="M2 2l12 12M14 2L2 14" />
                    </svg>
                  </span>
                </button>
              ) : (
                <span className="favorite-empty">
                  <span className="visually-hidden">Favorito {index + 1}, vacío</span>
                  <PlusIcon />
                </span>
              )}
            </li>
          )
        })}
      </ul>

      <SearchField value={query} label="Buscar en tus lecturas" placeholder="Busca en tus lecturas" onChange={setQuery} />

      {results.length ? (
        <ul className="glass results favorites-results">
          {results.map((book) => {
            const chosen = slots.includes(book.id)
            return (
              <li key={book.id}>
                <button type="button" className="result favorite-option" aria-pressed={chosen} disabled={full && !chosen} onClick={() => toggle(book.id)}>
                  <span aria-hidden>
                    <BookCover book={book} colors={colors.get(book.id)} size="thumb" photo />
                  </span>
                  <span className="result-info">
                    <span className="result-title clamp">{book.shortTitle}</span>
                    <span className="result-meta">{book.author}</span>
                    <span className="result-meta">
                      <BookStatus book={book} />
                    </span>
                  </span>
                  <span className="favorite-check" aria-hidden>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="status favorites-results" role="status">
          {shelf.length ? `Sin resultados para «${query.trim()}».` : 'Añade una lectura para poder destacarla.'}
        </p>
      )}

      {error && (
        <p className="status" role="alert">
          No queda espacio para guardar los cambios.
        </p>
      )}

      <div className="btn-row">
        <button type="button" className="btn btn--muted" onClick={back}>
          Cancelar
        </button>
        <button type="button" className="btn btn--solid" onClick={save}>
          Guardar
        </button>
      </div>
    </main>
  )
}
