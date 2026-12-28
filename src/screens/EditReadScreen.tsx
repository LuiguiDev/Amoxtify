import { useState } from 'react'
import { detailsFormFromBook, editionPatch } from '../components/bookDetails'
import { ReadForm } from '../components/ReadForm'
import { RemoveBookButton } from '../components/RemoveBookButton'
import { reviewDates } from '../components/review'
import type { CoverColors } from '../lib/covers'
import { readingSpan, todayIso, toPartialDate } from '../lib/library'
import { finishedOn } from '../lib/stats'
import type { EditionChanges, LibraryBook } from '../lib/types'

interface Props {
  book: LibraryBook
  authors: string[]
  colors?: CoverColors
  title?: string
  submitLabel?: string
  onSave: (changes: EditionChanges) => void
  onCancel: () => void
  /** Without it there is no "Eliminar libro" (the screen was opened to write the review, not from "Leídos"). */
  onRemove?: () => void
}

export function EditReadScreen({ book, authors, colors, title = 'Editar lectura', submitLabel = 'Guardar', onSave, onCancel, onRemove }: Props) {
  const [today] = useState(todayIso)
  const finished = finishedOn(book) ?? today
  const { start } = readingSpan(book)

  return (
    <>
      <h1 className="display gt gt--light">{title}</h1>

      <ReadForm
        review
        initialEdition={detailsFormFromBook(book)}
        initialReview={{ rating: book.rating ?? 0, start: toPartialDate(start), finish: toPartialDate(finished), opinion: book.opinion }}
        authors={authors}
        colors={colors}
        submitLabel={submitLabel}
        secondaryLabel="Cancelar"
        onSecondary={onCancel}
        onSubmit={({ draft, currentPage, cover }, review) => {
          const { dateStarted, dateRead } = reviewDates(review, today)
          onSave({
            patch: {
              ...editionPatch(book, draft),
              ...(review.rating && review.rating !== book.rating ? { rating: review.rating } : {}),
              ...(dateRead !== finished ? { dateRead } : {}),
              ...(dateStarted !== start ? { dateStarted } : {}),
              ...(review.opinion !== book.opinion ? { opinion: review.opinion } : {}),
            },
            currentPage,
            cover,
          })
        }}
      />

      {onRemove && <RemoveBookButton title={book.shortTitle} onRemove={onRemove} />}
    </>
  )
}
