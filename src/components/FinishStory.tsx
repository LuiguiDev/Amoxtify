import { useId, type Ref } from 'react'
import { STORY_BRAND } from '../config'
import { countLabel, formatDate, formatMonthYear, formatRating } from '../lib/format'
import { readingSpan } from '../lib/library'
import type { LibraryBook } from '../lib/types'
import { BookCover } from './BookCover'
import { STAR_PATH } from './StarRating'

const STARS = [1, 2, 3, 4, 5]
const GOLD = '#E8B64C'
const EMPTY = '#8A9ABB'

function StoryStars({ rating }: { rating: number }) {
  const id = useId()
  return (
    <div className="finish-story-stars">
      {STARS.map((star) => {
        const fill = Math.min(1, Math.max(0, rating - star + 1))
        return (
          <svg key={star} width="80" height="80" viewBox="0 0 24 24" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
            <clipPath id={`${id}-${star}`}>
              <rect width={24 * fill} height="24" />
            </clipPath>
            <path d={STAR_PATH} fill="none" stroke={EMPTY} />
            {fill > 0 && <path d={STAR_PATH} fill={GOLD} stroke={GOLD} clipPath={`url(#${id}-${star})`} />}
          </svg>
        )
      })}
    </div>
  )
}

const storyDate = (date: string) => (date.length === 10 ? formatDate(date) : formatMonthYear(date))

interface Props {
  book: LibraryBook
  opinion: string
  ref?: Ref<HTMLDivElement>
}

export function FinishStory({ book, opinion, ref }: Props) {
  const { start, end, days } = readingSpan(book)
  const review = opinion.trim()

  return (
    <div ref={ref} className="story finish-story bg bg--calm">
      <div className="finish-story-main">
        <p className="finish-story-heading gt gt--gold">Terminé de leer</p>
        <BookCover book={book} size="hero" photo />

        <div className="finish-story-book">
          <p className="finish-story-title gt gt--light clamp">{book.shortTitle}</p>
          <p className="finish-story-author">{book.author}</p>
        </div>

        {book.rating !== null && (
          <div className="finish-story-rating" role="img" aria-label={`Calificación: ${formatRating(book.rating)} de 5 estrellas`}>
            <StoryStars rating={book.rating} />
            <p className="finish-story-rating-number gt gt--gold">{formatRating(book.rating)}</p>
          </div>
        )}

        <div className={start ? 'finish-story-dates' : 'finish-story-dates finish-story-dates--end'}>
          {start && (
            <>
              <div className="finish-story-date">
                <p className="finish-story-date-label">Empecé</p>
                <p className="finish-story-date-value">{storyDate(start)}</p>
              </div>
              <div className="finish-story-span">
                <p className="finish-story-days">{countLabel(days ?? 1, 'día', 'días')}</p>
                <div className="finish-story-line" />
              </div>
            </>
          )}
          <div className="finish-story-date">
            <p className="finish-story-date-label">Terminé</p>
            <p className="finish-story-date-value">{storyDate(end)}</p>
          </div>
        </div>

        {review && (
          <div className="finish-story-opinion">
            <p className="finish-story-opinion-label">Mi opinión</p>
            <p className="finish-story-opinion-text clamp">{review}</p>
          </div>
        )}
      </div>

      <p className="glass story-footer finish-story-footer">{STORY_BRAND} · share my reading</p>
    </div>
  )
}
