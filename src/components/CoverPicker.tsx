import { useId, type ChangeEvent, type ReactNode } from 'react'
import { customCoverFromFile } from '../lib/covers'
import { BookCover, type CoverBook } from './BookCover'
import { PencilIcon } from './PencilIcon'

interface Props {
  book: CoverBook
  /** Title and author, above "Cambiar portada". */
  children: ReactNode
  onChange: (cover: string | null) => void
  onError: (message: string | null) => void
}

export function CoverPicker({ book, children, onChange, onError }: Props) {
  const inputId = useId()

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    let cover: string
    try {
      cover = await customCoverFromFile(file)
    } catch {
      return onError('No se pudo leer la imagen. Prueba con otra.')
    }
    try {
      onChange(cover)
      onError(null)
    } catch {
      onError('No queda espacio para guardar más portadas.')
    }
  }

  const remove = () => {
    onChange(null)
    onError(null)
  }

  return (
    <div className="edition-header">
      <label htmlFor={inputId} className="edition-cover">
        <BookCover book={book} size="edition" photo />
      </label>
      <div className="edition-heading">
        {children}
        <input id={inputId} type="file" accept="image/*" className="visually-hidden" onChange={pick} />
        <label htmlFor={inputId} className="btn edition-change-cover">
          <PencilIcon />
          Cambiar portada
        </label>
        {book.cover && (
          <button type="button" className="cover-picker-action cover-picker-action--muted" onClick={remove}>
            Quitar portada
          </button>
        )}
      </div>
    </div>
  )
}
