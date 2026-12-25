import { useState } from 'react'
import { BookCover } from '../components/BookCover'
import { StarRating } from '../components/StarRating'
import { useSaveError } from '../hooks/useSaveError'
import type { LibraryBook } from '../lib/types'

interface Props {
  book: LibraryBook
  onDone: (rating: number | null) => void
}

export function RatingScreen({ book, onDone }: Props) {
  const [rating, setRating] = useState(book.rating ?? 0)
  const [touched, setTouched] = useState(false)
  const { error, attempt } = useSaveError()

  return (
    <>
      <header className="finish-header">
        <h1 className="display gt gt--gold">¡Terminado!</h1>
        <BookCover book={book} size="card" photo />
        <h2 className="book-title">{book.shortTitle}</h2>
        <p className="subtitle">{book.author}</p>
      </header>

      <div className="field">
        <span id="finish-rating">¿Qué te pareció?</span>
        <StarRating
          labelledBy="finish-rating"
          value={rating}
          onChange={(value) => {
            setRating(value)
            setTouched(true)
          }}
        />
      </div>

      {error && (
        <p className="status" role="alert">
          {error}
        </p>
      )}

      <div className="btn-row finish-actions">
        <button type="button" className="btn btn--ghost" onClick={() => onDone(null)}>
          Omitir
        </button>
        <button type="button" className="btn btn--solid" disabled={!touched} onClick={() => attempt(() => onDone(rating))}>
          Calificar
        </button>
      </div>
    </>
  )
}
