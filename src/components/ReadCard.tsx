import { useState } from 'react'
import { Link } from 'react-router'
import type { CoverColors } from '../lib/covers'
import { formatMonthYear, formatRating } from '../lib/format'
import { finishedOn } from '../lib/stats'
import type { LibraryBook } from '../lib/types'
import { BookCover } from './BookCover'
import { StarIcon } from './StarRating'

interface Props {
  book: LibraryBook
  colors?: CoverColors
}

export function ReadCard({ book, colors }: Props) {
  const [open, setOpen] = useState(false)
  const finished = finishedOn(book)
  const detailsId = `read-card-${book.id}`

  return (
    <li className={open ? 'glass read-card read-card--open' : 'glass read-card'}>
      <h3 className="read-card-heading">
        <button type="button" className="read-card-summary" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen(!open)}>
          <BookCover book={book} colors={colors} size="thumb" photo />
          <span className="read-card-info">
            <span className="read-card-title clamp">{book.shortTitle}</span>
            <span className="read-card-meta">{book.author}</span>
            {(book.rating !== null || finished) && (
              <span className="read-card-meta">
                {book.rating !== null && (
                  <span className="read-card-rating">
                    <StarIcon className="read-card-star" />
                    <span className="visually-hidden">Calificación:</span>
                    {formatRating(book.rating)}
                  </span>
                )}
                {book.rating !== null && finished && ' · '}
                {finished && formatMonthYear(finished)}
              </span>
            )}
          </span>
          <svg className="read-card-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </h3>

      {book.opinion && (
        <div className="read-card-opinion" onClick={() => setOpen(!open)}>
          <p className={open ? 'read-card-opinion-text' : 'read-card-opinion-text read-card-opinion-text--short'}>
            <span className="visually-hidden">Mi opinión: </span>
            {book.opinion}
          </p>
        </div>
      )}

      <div id={detailsId} className="btn-row read-card-actions" hidden={!open}>
        <Link className="btn btn--ghost" to={`/lecturas/${book.id}/editar`} state={{ fromList: true }}>
          Editar
        </Link>
        <Link className="btn btn--solid" to={`/lecturas/${book.id}/compartir`} state={{ fromList: true, backLabel: 'Leídos' }}>
          Compartir
        </Link>
      </div>
    </li>
  )
}
