import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { CoverPicker } from '../components/CoverPicker'
import { StarRating } from '../components/StarRating'
import { useSaveError } from '../hooks/useSaveError'
import type { CoverColors } from '../lib/covers'
import { countLabel, MONTH_NAMES } from '../lib/format'
import { fromYearMonth, todayIso, toYearMonth, type YearMonth } from '../lib/library'
import { finishedOn } from '../lib/stats'
import type { BookOverride, LibraryBook } from '../lib/types'

const YEARS_BACK = 30

interface Draft extends YearMonth {
  rating: number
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
  const [initial] = useState<Draft>(state?.draft ?? { ...finished, rating: book.rating ?? 0 })
  const [rating, setRating] = useState(initial.rating)
  const [year, setYear] = useState(initial.year)
  const [month, setMonth] = useState(initial.month)
  const [currentYear] = useState(() => new Date().getFullYear())
  const firstYear = Math.min(finished.year, currentYear - YEARS_BACK)
  const years = Array.from({ length: currentYear - firstYear + 1 }, (_, index) => currentYear - index)

  const editEdition = async () => {
    const draft: Draft = { rating, year, month }
    await navigate('.', { replace: true, preventScrollReset: true, state: { ...state, draft } })
    navigate(`/lecturas/${book.id}/edicion`, { state: { fromList: true } })
  }

  const save = (event: FormEvent) => {
    event.preventDefault()
    const dateChanged = year !== finished.year || month !== finished.month
    attempt(() =>
      onSave({
        ...(rating && rating !== book.rating ? { rating } : {}),
        ...(dateChanged ? { dateRead: fromYearMonth({ year, month }) } : {}),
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

        <div className="field-row">
          <label className="field field--wide">
            <span>Mes de término (opcional)</span>
            <select value={month ?? ''} onChange={(event) => setMonth(event.target.value ? Number(event.target.value) : null)}>
              <option value="">Sin mes</option>
              {MONTH_NAMES.map((name, index) => (
                <option key={name} value={index + 1}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Año</span>
            <select value={year} onChange={(event) => setYear(Number(event.target.value))}>
              {years.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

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
