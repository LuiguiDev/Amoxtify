import { useState } from 'react'
import { coverColors, openLibraryCoverUrl, type CoverColors } from '../lib/covers'
import type { Book } from '../lib/types'

const MAX_WORD_LENGTH = { thumb: 7, card: 8, story: 9, feature: 9 }

type Size = keyof typeof MAX_WORD_LENGTH

interface Props {
  book: Pick<Book, 'id' | 'shortTitle' | 'isbn' | 'isbn13' | 'coverId'>
  size: Size
  colors?: CoverColors
  photo?: boolean
}

export function BookCover({ book, size, colors = coverColors(book.id), photo = false }: Props) {
  const [image, setImage] = useState<'loading' | 'loaded' | 'error'>('loading')
  const url = photo ? openLibraryCoverUrl(book, size === 'thumb' || size === 'card' ? 'M' : 'L') : null
  const longestWord = Math.max(...book.shortTitle.split(/\s+/).map((word) => word.length))
  const fit = Math.min(1, MAX_WORD_LENGTH[size] / longestWord)

  return (
    <span className={`cover cover--${size}`} style={colors} role="img" aria-label={`Portada de ${book.shortTitle}`}>
      <span className="clamp" style={{ fontSize: `${fit}em` }} aria-hidden>
        {book.shortTitle}
      </span>
      {url && image !== 'error' && (
        <img
          src={url}
          alt=""
          crossOrigin="anonymous"
          style={{ opacity: image === 'loaded' ? 1 : 0 }}
          onLoad={() => setImage('loaded')}
          onError={() => setImage('error')}
        />
      )}
    </span>
  )
}
