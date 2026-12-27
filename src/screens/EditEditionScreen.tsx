import { detailsFormFromBook, editionPatch, type BookDetailsSubmission } from '../components/bookDetails'
import { BookDetailsForm } from '../components/BookDetailsForm'
import { RemoveBookButton } from '../components/RemoveBookButton'
import type { EditionChanges, LibraryBook } from '../lib/types'

interface Props {
  book: LibraryBook
  authors: string[]
  onBack: () => void
  onSave: (changes: EditionChanges) => void
  onRemove?: () => void
}

export function EditEditionScreen({ book, authors, onBack, onSave, onRemove }: Props) {
  const save = ({ draft, currentPage, cover }: BookDetailsSubmission) => {
    onSave({ patch: editionPatch(book, draft), currentPage, cover })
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

      {onRemove && <RemoveBookButton title={book.shortTitle} onRemove={onRemove} />}
    </>
  )
}
