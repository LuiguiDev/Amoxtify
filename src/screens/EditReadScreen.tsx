import { useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { BookCover } from '../components/BookCover'
import { detailsFormFromBook, editionPatch, submissionFromForm } from '../components/bookDetails'
import { BookDetailsFields } from '../components/BookDetailsFields'
import { FinishDateFields } from '../components/FinishDateFields'
import { StarRating } from '../components/StarRating'
import { useSaveError } from '../hooks/useSaveError'
import type { CoverColors } from '../lib/covers'
import { fromYearMonth, OPINION_MAX_LENGTH, todayIso, toYearMonth } from '../lib/library'
import { finishedOn } from '../lib/stats'
import type { EditionChanges, LibraryBook } from '../lib/types'

const TABS = [
  { id: 'resena', label: 'Reseña' },
  { id: 'edicion', label: 'Edición' },
] as const

type Tab = (typeof TABS)[number]['id']

interface Props {
  book: LibraryBook
  authors: string[]
  colors?: CoverColors
  onSave: (changes: EditionChanges) => void
  onRemove: () => void
}

export function EditReadScreen({ book, authors, colors, onSave, onRemove }: Props) {
  const [tab, setTab] = useState<Tab>('resena')
  const { error, attempt } = useSaveError()
  const [coverError, setCoverError] = useState<string | null>(null)
  const finished = toYearMonth(finishedOn(book) ?? todayIso())
  const [rating, setRating] = useState(book.rating ?? 0)
  const [finish, setFinish] = useState(finished)
  const [opinion, setOpinion] = useState(book.opinion)
  const [edition, setEdition] = useState(() => detailsFormFromBook(book))

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setCoverError(null)
    const form = event.currentTarget
    if (!edition.title.trim() || !form.checkValidity()) {
      flushSync(() => setTab('edicion'))
      form.reportValidity()
      return
    }
    const { draft, currentPage, cover } = submissionFromForm(edition, authors)
    const dateChanged = finish.year !== finished.year || finish.month !== finished.month
    attempt(() =>
      onSave({
        patch: {
          ...editionPatch(book, draft),
          ...(rating && rating !== book.rating ? { rating } : {}),
          ...(dateChanged ? { dateRead: fromYearMonth(finish) } : {}),
          ...(opinion !== book.opinion ? { opinion } : {}),
        },
        currentPage,
        cover,
      }),
    )
  }

  return (
    <>
      <h1 className="display gt gt--light">Editar lectura</h1>

      <div className="tabs" role="tablist" aria-label="Editar lectura">
        {TABS.map((option) => (
          <button
            key={option.id}
            id={`edit-tab-${option.id}`}
            type="button"
            role="tab"
            className="tab"
            aria-selected={option.id === tab}
            aria-controls={`edit-panel-${option.id}`}
            onClick={() => setTab(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <form className="add-form" noValidate onSubmit={save}>
        <div id="edit-panel-resena" className="add-form" role="tabpanel" aria-labelledby="edit-tab-resena" hidden={tab !== 'resena'}>
          <div className="book-header">
            <BookCover book={book} colors={colors} size="card" photo />
            <header className="screen-header">
              <h2 className="book-title">{book.shortTitle}</h2>
              <p className="subtitle">{book.author}</p>
            </header>
          </div>

          <div className="field">
            <span id="edit-read-rating">Calificación</span>
            <StarRating value={rating} labelledBy="edit-read-rating" onChange={setRating} />
          </div>

          <FinishDateFields value={finish} onChange={setFinish} />

          <label className="field">
            <span className="opinion-label">
              Opinión (opcional)
              <span>
                {opinion.length}/{OPINION_MAX_LENGTH}
              </span>
            </span>
            <textarea rows={3} maxLength={OPINION_MAX_LENGTH} placeholder="¿Qué te pareció?" value={opinion} onChange={(event) => setOpinion(event.target.value)} />
          </label>
        </div>

        <div id="edit-panel-edicion" className="add-form" role="tabpanel" aria-labelledby="edit-tab-edicion" hidden={tab !== 'edicion'}>
          <BookDetailsFields
            value={edition}
            authors={authors}
            showProgress={false}
            onChange={(changes) => setEdition((current) => ({ ...current, ...changes }))}
            onError={setCoverError}
          />
        </div>

        {(coverError ?? error) && (
          <p className="status" role="alert">
            {coverError ?? error}
          </p>
        )}

        <div className="btn-row">
          <button type="button" className="btn btn--danger" onClick={() => {
              setCoverError(null)
              attempt(onRemove)
            }}>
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
