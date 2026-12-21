import { Link } from 'react-router'
import type { CoverColors } from '../lib/covers'
import { formatNumber } from '../lib/format'
import { progressPercent } from '../lib/library'
import type { LibraryBook } from '../lib/types'
import { BookCover } from './BookCover'
import { ProgressBar } from './ProgressBar'

interface Props {
  book: LibraryBook
  colors?: CoverColors
  onUpdate: () => void
}

export function BookCard({ book, colors, onUpdate }: Props) {
  const percent = progressPercent(book)

  return (
    <li className="glass card">
      <div className="card-main">
        <BookCover book={book} colors={colors} size="card" photo />
        <div className="card-info">
          <div>
            <h2 className="card-title">{book.shortTitle}</h2>
            <p className="card-author">{book.author}</p>
          </div>
          {percent !== null && <p className="card-percent gt gt--gold">{percent}%</p>}
        </div>
      </div>
      <div className="card-progress">
        {percent !== null && <ProgressBar value={percent} />}
        <p className="card-pages">
          {book.pages ? (
            <>
              {formatNumber(book.currentPage)} <span>/ {formatNumber(book.pages)} páginas</span>
            </>
          ) : (
            <>Página {formatNumber(book.currentPage)}</>
          )}
        </p>
      </div>
      <div className="card-actions">
        <Link className="icon-btn card-edition" aria-label={`Cambiar la edición de «${book.shortTitle}»`} to={`/lecturas/${book.id}/edicion`} state={{ fromList: true }}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 7a2 2 0 0 0-2 2v11" />
            <path d="M5.803 18H5a2 2 0 0 0 0 4h9.5a.5.5 0 0 0 .5-.5V21" />
            <path d="M9 15V4a2 2 0 0 1 2-2h9.5a.5.5 0 0 1 .5.5v14a.5.5 0 0 1-.5.5H11a2 2 0 0 1 0-4h10" />
          </svg>
        </Link>
        <button type="button" className="btn btn--outline" onClick={onUpdate}>
          Actualizar progreso
        </button>
      </div>
    </li>
  )
}
