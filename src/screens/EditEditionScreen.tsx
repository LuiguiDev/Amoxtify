import { detailsFormFromBook, type BookDetailsSubmission } from '../components/bookDetails'
import { BookDetailsForm } from '../components/BookDetailsForm'
import type { BookOverride, LibraryBook } from '../lib/types'

interface Props {
  book: LibraryBook
  authors: string[]
  onBack: () => void
  onSave: (patch: BookOverride) => void
  onUpdateProgress: (page: number) => void
  onChangeCover: (cover: string | null) => void
}

export function EditEditionScreen({ book, authors, onBack, onSave, onUpdateProgress, onChangeCover }: Props) {
  const save = ({ draft, currentPage, cover }: BookDetailsSubmission) => {
    if (cover !== book.cover) onChangeCover(cover)

    const patch: BookOverride = {}
    if (draft.title !== book.title) patch.title = draft.title
    if (draft.author !== book.author) patch.author = draft.author
    if (draft.isbn !== book.isbn) patch.isbn = draft.isbn
    if (draft.isbn13 !== book.isbn13) patch.isbn13 = draft.isbn13
    if (draft.coverId !== book.coverId) patch.coverId = draft.coverId
    if (draft.pages !== book.pages) patch.pages = draft.pages

    if (Object.keys(patch).length) onSave(patch)
    if (currentPage !== book.currentPage) onUpdateProgress(currentPage)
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
        onCancel={onBack}
        onSubmit={save}
      />
    </>
  )
}
