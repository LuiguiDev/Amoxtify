import { Link } from 'react-router'
import type { CoverColors } from '../lib/covers'
import { formatNumber } from '../lib/format'
import { progressPercent } from '../lib/library'
import type { LibraryBook } from '../lib/types'
import { BookCover } from './BookCover'
import { PencilIcon } from './PencilIcon'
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
          <PencilIcon />
        </Link>
        <button type="button" className="btn btn--outline" onClick={onUpdate}>
          Actualizar progreso
        </button>
      </div>
    </li>
  )
}
