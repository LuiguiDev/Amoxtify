import type { BookOverride, LibraryBook } from '../lib/types'
import { detailsFormFromBook, type BookDetailsSubmission } from './bookDetails'
import { BookDetailsForm } from './BookDetailsForm'
import { Modal } from './Modal'

interface Props {
  book: LibraryBook
  authors: string[]
  onClose: () => void
  onSave: (patch: BookOverride) => void
  onUpdateProgress: (page: number) => void
  onChangeCover: (cover: string | null) => void
}

export function EditEditionModal({ book, authors, onClose, onSave, onUpdateProgress, onChangeCover }: Props) {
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
    onClose()
  }

  return (
    <Modal labelledBy="edit-edition-title" className="modal--top" onClose={onClose}>
      <header className="modal-header">
        <p className="eyebrow">Editar edición</p>
        <h2 id="edit-edition-title" className="modal-title">
          Detalles del libro
        </h2>
      </header>

      <BookDetailsForm
        key={book.id}
        initialValue={detailsFormFromBook(book)}
        authors={authors}
        cancelLabel="Atrás"
        submitLabel="Actualizar"
        onCancel={onClose}
        onSubmit={save}
      />
    </Modal>
  )
}
