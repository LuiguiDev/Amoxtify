import { useState, type FormEvent } from 'react'
import type { CoverColors } from '../lib/covers'
import { MONTH_NAMES } from '../lib/format'
import { fromYearMonth, todayIso, toYearMonth } from '../lib/library'
import { finishedOn } from '../lib/stats'
import type { BookOverride, LibraryBook } from '../lib/types'
import { CoverPicker } from './CoverPicker'
import { Modal } from './Modal'
import { StarRating } from './StarRating'

const YEARS_BACK = 30

interface Props {
  book: LibraryBook
  colors?: CoverColors
  onClose: () => void
  onSave: (patch: BookOverride) => void
  onRemove: () => void
  onChangeCover: (cover: string | null) => void
}

export function EditReadModal({ book, colors, onClose, onSave, onRemove, onChangeCover }: Props) {
  const [coverError, setCoverError] = useState<string | null>(null)
  const finished = toYearMonth(finishedOn(book) ?? todayIso())
  const [rating, setRating] = useState(book.rating ?? 0)
  const [year, setYear] = useState(finished.year)
  const [month, setMonth] = useState(finished.month)
  const [currentYear] = useState(() => new Date().getFullYear())
  const firstYear = Math.min(finished.year, currentYear - YEARS_BACK)
  const years = Array.from({ length: currentYear - firstYear + 1 }, (_, index) => currentYear - index)

  const save = (event: FormEvent) => {
    event.preventDefault()
    const dateChanged = year !== finished.year || month !== finished.month
    onSave({
      ...(rating && rating !== book.rating ? { rating } : {}),
      ...(dateChanged ? { dateRead: fromYearMonth({ year, month }) } : {}),
    })
  }

  return (
    <Modal labelledBy="edit-read-title" onClose={onClose}>
      <div className="book-header">
        <CoverPicker book={book} colors={colors} size="modal" onChange={onChangeCover} onError={setCoverError} />
        <header className="modal-header">
          <p className="eyebrow">Editar lectura</p>
          <h2 id="edit-read-title" className="modal-title">
            {book.shortTitle}
          </h2>
          <p className="modal-meta">{book.author}</p>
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

        <div className="btn-row">
          <button type="button" className="btn btn--danger" onClick={onRemove}>
            Eliminar
          </button>
          <button type="submit" className="btn btn--solid">
            Guardar
          </button>
        </div>
      </form>
    </Modal>
  )
}
