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
  const finished = finishedOn(book)

  return (
    <li className="glass read-card">
      <BookCover book={book} colors={colors} size="thumb" photo />
      <div className="read-card-info">
        <h3 className="read-card-title clamp">{book.shortTitle}</h3>
        <p className="read-card-meta">{book.author}</p>
        {finished && <p className="read-card-meta">Terminado · {formatMonthYear(finished)}</p>}
      </div>
      {book.rating !== null && (
        <p className="read-card-rating">
          <StarIcon className="read-card-star" />
          <span className="visually-hidden">Calificación:</span>
          {formatRating(book.rating)}
        </p>
      )}
      <Link className="icon-btn read-card-edit" aria-label={`Editar «${book.shortTitle}»`} to={`/lecturas/${book.id}/editar`} state={{ fromList: true }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 20h4L19 9a2.83 2.83 0 0 0-4-4L4 16zM13.5 6.5l4 4" />
        </svg>
      </Link>
    </li>
  )
}
