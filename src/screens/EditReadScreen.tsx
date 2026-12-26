import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { CoverPicker } from '../components/CoverPicker'
import { FinishDateFields } from '../components/FinishDateFields'
import { StarRating } from '../components/StarRating'
import { useSaveError } from '../hooks/useSaveError'
import type { CoverColors } from '../lib/covers'
import { countLabel } from '../lib/format'
import { fromYearMonth, todayIso, toYearMonth, type YearMonth } from '../lib/library'
import { finishedOn } from '../lib/stats'
import type { BookOverride, LibraryBook } from '../lib/types'

interface Draft {
  rating: number
  finish: YearMonth
}

interface Props {
  book: LibraryBook
  colors?: CoverColors
  onSave: (patch: BookOverride) => void
  onRemove: () => void
  onChangeCover: (cover: string | null) => void
}

export function EditReadScreen({ book, colors, onSave, onRemove, onChangeCover }: Props) {
  const [coverError, setCoverError] = useState<string | null>(null)
  const { error, attempt } = useSaveError()
  const finished = toYearMonth(finishedOn(book) ?? todayIso())
  const { state } = useLocation()
  const navigate = useNavigate()
  const [initial] = useState<Draft>(state?.draft ?? { finish: finished, rating: book.rating ?? 0 })
  const [rating, setRating] = useState(initial.rating)
  const [finish, setFinish] = useState(initial.finish)

  const editEdition = async () => {
    const draft: Draft = { rating, finish }
    await navigate('.', { replace: true, preventScrollReset: true, state: { ...state, draft } })
    navigate(`/lecturas/${book.id}/edicion`, { state: { fromList: true } })
  }

  const save = (event: FormEvent) => {
    event.preventDefault()
    const dateChanged = finish.year !== finished.year || finish.month !== finished.month
    attempt(() =>
      onSave({
        ...(rating && rating !== book.rating ? { rating } : {}),
        ...(dateChanged ? { dateRead: fromYearMonth(finish) } : {}),
      }),
    )
  }

  return (
    <>
      <h1 className="display gt gt--light">Editar lectura</h1>
      <div className="book-header">
        <CoverPicker book={book} colors={colors} size="card" onChange={onChangeCover} onError={setCoverError} />
        <header className="screen-header">
          <h2 className="book-title">{book.shortTitle}</h2>
          <p className="subtitle">{book.author}</p>
          <p className="subtitle">{book.pages ? countLabel(book.pages, 'página', 'páginas') : 'Páginas sin registrar'}</p>
          <button type="button" className="link-btn" onClick={editEdition}>
            Editar edición
          </button>
        </header>
      </div>

      {coverError && (
        <p className="status" role="alert">
          {coverError}
        </p>
      )}

      <form className="add-form" onSubmit={save}>
        <div className="field">
          <span id="edit-read-rating">Calificación</span>
          <StarRating value={rating} labelledBy="edit-read-rating" onChange={setRating} />
        </div>

        <FinishDateFields value={finish} onChange={setFinish} />

        {error && (
          <p className="status" role="alert">
            {error}
          </p>
        )}

        <div className="btn-row">
          <button type="button" className="btn btn--danger" onClick={() => attempt(onRemove)}>
            Eliminar
          </button>
          <button type="submit" className="btn btn--solid">
            Guardar
          </button>
        </div>
      </form>
    </>
  )
}
