import { useMemo, useState } from 'react'
import { countLabel, formatNumber, formatRating } from '../lib/format'
import { bestRatedAuthors, MIN_BOOKS_FOR_RATING, periodPhrase, type AuthorStats, type ReadingSummary } from '../lib/stats'
import { AuthorAvatar } from './AuthorAvatar'
import { ProgressBar } from './ProgressBar'

type Ranking = 'read' | 'rating'

const RANKINGS: { id: Ranking; label: string }[] = [
  { id: 'read', label: 'Más leído' },
  { id: 'rating', label: 'Mejor calificado' },
]

const MAX_AUTHORS = 10

const MIN_BOOKS_LABEL = `${MIN_BOOKS_FOR_RATING} libros leídos o más`

export function AuthorRanking({ summary }: { summary: ReadingSummary }) {
  const [ranking, setRanking] = useState<Ranking>('read')
  const byRating = ranking === 'rating'
  const authors = useMemo(
    () => (byRating ? bestRatedAuthors(summary.authors) : summary.authors).slice(0, MAX_AUTHORS),
    [byRating, summary.authors],
  )
  const mostBooks = summary.authors[0]?.count ?? 1

  const row = (author: AuthorStats) => {
    const rating = author.averageRating
    return byRating
      ? { bar: ((rating ?? 0) / 5) * 100, meta: countLabel(author.count, 'libro', 'libros'), value: formatRating(rating ?? 0) }
      : {
          bar: (author.count / mostBooks) * 100,
          meta: rating !== null ? `${formatRating(rating)} de promedio` : 'Sin calificar',
          value: formatNumber(author.count),
        }
  }

  return (
    <>
      <div className="segmented" role="group" aria-label="Ordenar autores">
        {RANKINGS.map((option) => (
          <button key={option.id} type="button" aria-pressed={option.id === ranking} onClick={() => setRanking(option.id)}>
            {option.label}
          </button>
        ))}
      </div>

      {authors.length ? (
        <ol className="glass ranking">
          {authors.map((author, index) => {
            const { bar, meta, value } = row(author)
            return (
              <li key={author.name} className="ranking-item">
                <span className="ranking-position">{index + 1}</span>
                <AuthorAvatar name={author.name} size="M" className="avatar" />
                <div className="ranking-body">
                  <p className="ranking-name">{author.name}</p>
                  <ProgressBar value={bar} />
                  <p className="ranking-meta">{meta}</p>
                </div>
                <p className="ranking-value gt gt--gold">{value}</p>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="glass empty">
          {byRating ? `Ningún autor tiene ${MIN_BOOKS_LABEL} ${periodPhrase(summary)}.` : `No terminaste ningún libro ${periodPhrase(summary)}.`}
        </p>
      )}

      {byRating && authors.length > 0 && <p className="footnote">Solo autores con {MIN_BOOKS_LABEL}</p>}
    </>
  )
}
