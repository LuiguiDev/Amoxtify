import type { ChangeEvent } from 'react'
import { customCoverFromFile, type CoverColors } from '../lib/covers'
import { BookCover, type CoverBook } from './BookCover'

interface Props {
  book: CoverBook
  size: 'thumb' | 'modal' | 'card'
  colors?: CoverColors
  onChange: (cover: string | null) => void
  onError: (message: string | null) => void
}

export function CoverPicker({ book, size, colors, onChange, onError }: Props) {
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
    <div className={`cover-picker cover-picker--${size}`}>
      <label className="cover-picker-choose">
        <BookCover book={book} size={size} colors={colors} photo />
        <span className="cover-picker-action">{book.cover ? 'Cambiar portada' : 'Subir portada'}</span>
        <input type="file" accept="image/*" className="visually-hidden" onChange={pick} />
      </label>
      {book.cover && (
        <button type="button" className="cover-picker-action cover-picker-action--muted" onClick={remove}>
          Quitar portada
        </button>
      )}
    </div>
  )
}
