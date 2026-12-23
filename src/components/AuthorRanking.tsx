import { useMemo, useState } from 'react'
import { countLabel, formatNumber, formatRating } from '../lib/format'
import { bestRatedAuthors, MIN_BOOKS_FOR_RATING, periodPhrase, type ReadingSummary } from '../lib/stats'
import { AuthorAvatar } from './AuthorAvatar'
import { AuthorStory } from './AuthorStory'
import { ProgressBar } from './ProgressBar'
import { StoryShare } from './StoryShare'

type Ranking = 'read' | 'rating'

const RANKINGS: { id: Ranking; label: string }[] = [
  { id: 'read', label: 'Más leído' },
  { id: 'rating', label: 'Mejor calificado' },
]

const MAX_AUTHORS = 10
const STORY_AUTHORS = 5

const MIN_BOOKS_LABEL = `${MIN_BOOKS_FOR_RATING} libros leídos o más`

export function AuthorRanking({ summary }: { summary: ReadingSummary }) {
  const [ranking, setRanking] = useState<Ranking>('read')
  const byRating = ranking === 'rating'
  const authors = useMemo(() => {
    const ranked = byRating ? bestRatedAuthors(summary.authors) : summary.authors
    const mostBooks = summary.authors[0]?.count ?? 1
    return ranked.slice(0, MAX_AUTHORS).map(({ name, count, averageRating }) => ({
      name,
      bar: byRating ? ((averageRating ?? 0) / 5) * 100 : (count / mostBooks) * 100,
      meta: byRating ? countLabel(count, 'libro', 'libros') : averageRating === null ? 'Sin calificar' : `${formatRating(averageRating)} de promedio`,
      value: byRating ? formatRating(averageRating ?? 0) : formatNumber(count),
    }))
  }, [byRating, summary.authors])
  const title = byRating ? 'Mejor calificados' : 'Más leídos'
  const subtitle = byRating ? `Autores con ${MIN_BOOKS_LABEL}` : 'Libros leídos por autor'
  const period = periodPhrase(summary)
  const years = summary.period === 'all' ? `${summary.from}-${summary.to}` : summary.period

  const list = (
    <>
      <ol className="glass ranking">
        {authors.map(({ name, bar, meta, value }, index) => (
          <li key={name} className="ranking-item">
            <div className="ranking-portrait">
              <AuthorAvatar name={name} size={index === 0 ? 'L' : 'M'} className="avatar" />
              <span className="ranking-position">{index + 1}</span>
            </div>
            <div className="ranking-body">
              <p className="ranking-name">{name}</p>
              <div className="ranking-score">
                <ProgressBar value={bar} />
                <p className="ranking-value">{value}</p>
              </div>
              <p className="ranking-meta">{meta}</p>
            </div>
          </li>
        ))}
      </ol>
      {byRating && <p className="footnote">Solo autores con {MIN_BOOKS_LABEL}</p>}
    </>
  )

  return (
    <>
      <div className="segmented segmented--authors" role="group" aria-label="Ordenar autores">
        {RANKINGS.map((option) => (
          <button key={option.id} type="button" aria-pressed={option.id === ranking} onClick={() => setRanking(option.id)}>
            {option.label}
          </button>
        ))}
      </div>

      {authors.length ? (
        <StoryShare
          list={list}
          fileName={`mis-autores-${byRating ? 'mejor-calificados' : 'mas-leidos'}-${years}.png`}
          title={`Mis autores ${title.toLowerCase()} ${period}`}
        >
          {(ref) => <AuthorStory ref={ref} authors={authors.slice(0, STORY_AUTHORS)} title={title} subtitle={`${subtitle} · ${period}`} />}
        </StoryShare>
      ) : (
        <p className="glass empty">
          {byRating ? `No hay autores con ${MIN_BOOKS_LABEL} y al menos una calificación ${period}.` : `No terminaste ningún libro ${period}.`}
        </p>
      )}
    </>
  )
}
