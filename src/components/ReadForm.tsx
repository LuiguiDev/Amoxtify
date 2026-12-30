import { useState, type FormEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigate } from 'react-router'
import { useSaveError } from '../hooks/useSaveError'
import type { CoverColors } from '../lib/covers'
import { shortTitle } from '../lib/goodreads'
import { readingSpan, todayIso } from '../lib/library'
import { BookCover } from './BookCover'
import { submissionFromForm, type BookDetailsFormValue, type BookDetailsSubmission } from './bookDetails'
import { BookDetailsFields } from './BookDetailsFields'
import { reviewDates, reviewError, type ReviewValue } from './review'
import { ReviewFields } from './ReviewFields'

const TABS = [
  { id: 'resena', label: 'Reseña' },
  { id: 'edicion', label: 'Edición' },
] as const

type Tab = (typeof TABS)[number]['id']

interface Props {
  initialEdition: BookDetailsFormValue
  initialReview: ReviewValue
  authors: string[]
  colors?: CoverColors
  /** Without a review the form is only the edition, with "Voy en la página". */
  review: boolean
  /** Edition first, then the review as a second step ("Siguiente"), instead of tabs. */
  steps?: boolean
  /** Shown above the edition while `steps`. */
  intro?: ReactNode
  submitLabel: string
  /** Without it there is no "Cancelar": the back link of the screen already does the same. */
  onCancel?: () => void
  onSubmit: (submission: BookDetailsSubmission, review: ReviewValue) => void
}

export function ReadForm({ initialEdition, initialReview, authors, colors, review, steps = false, intro, submitLabel, onCancel, onSubmit }: Props) {
  const [tab, setTab] = useState<Tab>(!steps && initialEdition.title.trim() ? 'resena' : 'edicion')
  const { error, attempt } = useSaveError()
  const [formError, setFormError] = useState<string | null>(null)
  const [edition, setEdition] = useState(initialEdition)
  const [reviewValue, setReviewValue] = useState(initialReview)
  // The review step is a history entry, so the browser's back returns to the edition without losing the draft.
  const location = useLocation()
  const navigate = useNavigate()
  const step: Tab = location.state?.step === 'resena' && edition.title.trim() ? 'resena' : 'edicion'
  const shown = review ? (steps ? step : tab) : 'edicion'
  const reviewStep = steps && shown === 'resena'
  const Heading = steps ? 'h1' : 'h2'
  const today = todayIso()
  const { days } = readingSpan({ history: [], dateAdded: null, ...reviewDates(reviewValue, today) })

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)
    const form = event.currentTarget
    if (!edition.title.trim() || !form.checkValidity()) {
      flushSync(() => setTab('edicion'))
      form.reportValidity()
      return
    }
    if (review && steps && shown === 'edicion') {
      navigate({ pathname: location.pathname, search: location.search }, { state: { ...location.state, step: 'resena' } })
      window.scrollTo(0, 0)
      return
    }
    const invalid = review ? reviewError(reviewValue, today) : null
    if (invalid) {
      setTab('resena')
      setFormError(invalid)
      return
    }
    attempt(() => onSubmit(submissionFromForm(edition, authors), reviewValue))
  }

  return (
    <>
      {(!steps || shown === 'edicion') && intro}

      {review && !steps && (
        <div className="tabs" role="tablist" aria-label="Datos de la lectura">
          {TABS.map((option) => (
            <button
              key={option.id}
              id={`read-tab-${option.id}`}
              type="button"
              role="tab"
              className="tab"
              aria-selected={option.id === tab}
              aria-controls={`read-panel-${option.id}`}
              onClick={() => setTab(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}

      <form className="add-form" noValidate onSubmit={save}>
        {review && (
          <div
            id="read-panel-resena"
            className="add-form"
            role={steps ? undefined : 'tabpanel'}
            aria-labelledby={steps ? undefined : 'read-tab-resena'}
            hidden={shown !== 'resena'}
          >
            <div className="book-header">
              <BookCover book={{ ...edition, shortTitle: shortTitle(edition.title) }} colors={colors} size="card" photo />
              <header className="screen-header">
                <Heading className="book-title">{shortTitle(edition.title)}</Heading>
                <p className="subtitle">{edition.author.trim() || 'Autor desconocido'}</p>
              </header>
            </div>

            <ReviewFields value={reviewValue} days={days} onChange={(changes) => setReviewValue((current) => ({ ...current, ...changes }))} />
          </div>
        )}

        <div
          id="read-panel-edicion"
          className="add-form"
          role={review && !steps ? 'tabpanel' : undefined}
          aria-labelledby={review && !steps ? 'read-tab-edicion' : undefined}
          hidden={shown !== 'edicion'}
        >
          <BookDetailsFields
            value={edition}
            authors={authors}
            heading={Heading}
            showProgress={!review}
            onChange={(changes) => setEdition((current) => ({ ...current, ...changes }))}
            onError={setFormError}
          />
        </div>

        {(formError ?? error) && (
          <p className="status" role="alert">
            {formError ?? error}
          </p>
        )}

        <div className="btn-row">
          {(reviewStep || onCancel) && (
            <button
              type="button"
              className="btn btn--muted"
              onClick={() => {
                setFormError(null)
                if (reviewStep) navigate(-1)
                else if (onCancel) attempt(onCancel)
              }}
            >
              {reviewStep ? 'Atrás' : 'Cancelar'}
            </button>
          )}
          <button type="submit" className="btn btn--solid" disabled={!review && !edition.title.trim()}>
            {review && steps && shown === 'edicion' ? 'Siguiente' : submitLabel}
          </button>
        </div>
      </form>
    </>
  )
}
