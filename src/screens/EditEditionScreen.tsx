import { detailsFormFromBook, type BookDetailsSubmission } from '../components/bookDetails'
import { BookDetailsForm } from '../components/BookDetailsForm'
import { useSaveError } from '../hooks/useSaveError'
import type { BookOverride, EditionChanges, LibraryBook } from '../lib/types'

interface Props {
  book: LibraryBook
  authors: string[]
  onBack: () => void
  onSave: (changes: EditionChanges) => void
  onRemove?: () => void
}

export function EditEditionScreen({ book, authors, onBack, onSave, onRemove }: Props) {
  const { error, attempt } = useSaveError()

  const save = ({ draft, currentPage, cover }: BookDetailsSubmission) => {
    const patch: BookOverride = {}
    if (draft.title !== book.title) patch.title = draft.title
    if (draft.author !== book.author) patch.author = draft.author
    if (draft.isbn !== book.isbn) patch.isbn = draft.isbn
    if (draft.isbn13 !== book.isbn13) patch.isbn13 = draft.isbn13
    if (draft.coverId !== book.coverId) patch.coverId = draft.coverId
    if (draft.pages !== book.pages) patch.pages = draft.pages

    onSave({ patch, currentPage, cover })
    onBack()
  }

  return (
    <>
      <header className="screen-header">
        <h1 className="display gt gt--light">Editar edición</h1>
      </header>

      <BookDetailsForm
        initialValue={detailsFormFromBook(book)}
        authors={authors}
        cancelLabel="Cancelar"
        submitLabel="Actualizar"
        showProgress={book.shelf !== 'read'}
        onCancel={onBack}
        onSubmit={save}
      />

      {onRemove && (
        <button type="button" className="btn btn--danger" onClick={() => attempt(onRemove)}>
          Eliminar libro
        </button>
      )}
      {error && (
        <p className="status" role="alert">
          {error}
        </p>
      )}
    </>
  )
}
