import { useState } from 'react'
import type { LibraryBook } from '../lib/types'
import { BookCover } from './BookCover'
import { Modal } from './Modal'
import { StarRating } from './StarRating'

interface Props {
  book: LibraryBook
  onDone: (rating: number | null) => void
}

export function RatingModal({ book, onDone }: Props) {
  const [rating, setRating] = useState(book.rating ?? 0)
  const [touched, setTouched] = useState(false)

  return (
    <Modal labelledBy="rating-title" onClose={() => onDone(null)}>
      <div className="book-header book-header--finish">
        <BookCover book={book} size="modal" photo />
        <div className="modal-header">
          <p className="finish-title gt gt--gold">¡Terminado!</p>
          <h2 id="rating-title" className="modal-title">
            {book.shortTitle}
          </h2>
        </div>
      </div>

      <StarRating
        value={rating}
        onChange={(value) => {
          setRating(value)
          setTouched(true)
        }}
      />

      <div className="btn-row finish-actions">
        <button type="button" className="btn btn--ghost" onClick={() => onDone(null)}>
          Omitir
        </button>
        <button type="button" className="btn btn--solid" disabled={!touched} onClick={() => onDone(rating)}>
          Calificar
        </button>
      </div>
    </Modal>
  )
}
