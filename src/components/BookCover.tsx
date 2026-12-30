import { useState } from 'react'
import { coverColors, openLibraryCoverUrl, type CoverColors } from '../lib/covers'
import type { LibraryBook } from '../lib/types'

const MAX_WORD_LENGTH = { thumb: 7, favorite: 9, card: 8, edition: 10, story: 9, feature: 9, hero: 10 }

type Size = keyof typeof MAX_WORD_LENGTH

export type CoverBook = Pick<LibraryBook, 'id' | 'shortTitle' | 'isbn' | 'isbn13' | 'coverId'> & Partial<Pick<LibraryBook, 'cover'>>

interface Props {
  book: CoverBook
  size: Size
  colors?: CoverColors
  photo?: boolean
}

export function BookCover({ book, size, colors = coverColors(book.id), photo = false }: Props) {
  const [loaded, setLoaded] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const url = book.cover ?? (photo ? openLibraryCoverUrl(book, size === 'thumb' || size === 'favorite' || size === 'card' ? 'M' : 'L') : null)
  const longestWord = Math.max(...book.shortTitle.split(/\s+/).map((word) => word.length))
  const fit = Math.min(1, MAX_WORD_LENGTH[size] / longestWord)

  return (
    <span className={`cover cover--${size}`} style={colors} role="img" aria-label={`Portada de ${book.shortTitle}`}>
      <span className="clamp" style={{ fontSize: `${fit}em` }} aria-hidden>
        {book.shortTitle}
      </span>
      {url && url !== failed && (
        <img
          src={url}
          alt=""
          crossOrigin="anonymous"
          style={{ opacity: url === loaded ? 1 : 0 }}
          onLoad={() => setLoaded(url)}
          onError={() => setFailed(url)}
        />
      )}
    </span>
  )
}
