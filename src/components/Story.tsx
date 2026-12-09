import type { Ref } from 'react'
import { PROFILE, STORY_BRAND } from '../config'
import { coverColorsFor } from '../lib/covers'
import { countLabel, formatNumber, formatRating } from '../lib/format'
import type { YearInBooks } from '../lib/stats'
import { BookCover } from './BookCover'
import { ProgressBar } from './ProgressBar'

function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean)
  return words.length > 1 ? `${words[0][0]}${words[words.length - 1][0]}` : (words[0]?.[0] ?? '?')
}

interface Props {
  stats: YearInBooks
  ref?: Ref<HTMLDivElement>
}

export function Story({ stats, ref }: Props) {
  const { year, books, pages, topAuthor, highlight } = stats
  const covers = books.slice(0, 5)
  const colors = coverColorsFor(covers.map((book) => book.id))

  return (
    <div ref={ref} className="story bg">
      <div className="story-profile">
        <div className="story-avatar">
          <img src={PROFILE.photo} alt={`Foto de perfil de ${PROFILE.name}`} />
        </div>
        <div className="story-identity">
          <p className="story-name">{PROFILE.name}</p>
          <p className="story-handle">{PROFILE.handle}</p>
        </div>
      </div>

      <div className="story-totals">
        <div className="story-books">
          <p className="story-label">He leído en {year}</p>
          <div className="story-count">
            <p className="story-count-number gt gt--blue">{formatNumber(books.length)}</p>
            <p className="story-count-unit">{books.length === 1 ? 'libro' : 'libros'}</p>
          </div>
        </div>
        <div className="story-pages">
          <p className="story-pages-number gt gt--gold">{formatNumber(pages)}</p>
          <p className="story-pages-unit">{pages === 1 ? 'página' : 'páginas'}</p>
        </div>
      </div>

      {covers.length > 0 && (
        <div className="story-covers">
          {covers.map((book) => (
            <BookCover key={book.id} book={book} colors={colors.get(book.id)} size="story" />
          ))}
        </div>
      )}

      <div className="story-divider" />

      {topAuthor && (
        <div className="glass story-card">
          <div className="story-portrait" aria-hidden>
            {initials(topAuthor.name)}
          </div>
          <div className="story-card-body">
            <p className="story-eyebrow">Autor más leído</p>
            <p className="story-author gt gt--light clamp">{topAuthor.name}</p>
            <div className="story-chips">
              <p className="story-chip">{countLabel(topAuthor.count, 'libro leído', 'libros leídos')}</p>
              {topAuthor.averageRating !== null && (
                <p className="story-chip story-chip--gold">{formatRating(topAuthor.averageRating)} de promedio</p>
              )}
            </div>
          </div>
        </div>
      )}

      {highlight && (
        <div className="glass story-card story-card--gold">
          <BookCover key={highlight.id} book={highlight} size="feature" photo />
          <div className="story-card-body">
            <p className="story-eyebrow">{highlight.rating !== null ? 'Su mejor calificado' : 'Su lectura más reciente'}</p>
            <p className="story-title gt gt--light clamp">{highlight.shortTitle}</p>
            <p className="story-subtitle">{highlight.author}</p>
            {highlight.rating !== null && (
              <div className="story-rating">
                <p className="story-rating-number gt gt--gold">{formatRating(highlight.rating)}</p>
                <ProgressBar value={(highlight.rating / 5) * 100} />
              </div>
            )}
          </div>
        </div>
      )}

      <p className="glass story-footer">
        {STORY_BRAND} · {year} en libros
      </p>
    </div>
  )
}
