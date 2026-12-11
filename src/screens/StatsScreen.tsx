import { useMemo, useState } from 'react'
import { AuthorRanking } from '../components/AuthorRanking'
import { StoryShare } from '../components/StoryShare'
import { countLabel } from '../lib/format'
import { periodPhrase, readingSummary, readingYears, type Period } from '../lib/stats'
import type { LibraryBook } from '../lib/types'

type Section = 'resumen' | 'autores'

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'autores', label: 'Autores' },
]

export function StatsScreen({ books }: { books: LibraryBook[] }) {
  const years = useMemo(() => readingYears(books), [books])
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('all')
  const period = selectedPeriod === 'all' || years.includes(selectedPeriod) ? selectedPeriod : 'all'
  const summary = useMemo(() => readingSummary(books, period), [books, period])
  const [section, setSection] = useState<Section>('resumen')

  return (
    <main className="screen">
      <header className="screen-header">
        <p className="eyebrow">Historial de lecturas</p>
        <h1 className="display gt gt--light">Estadísticas</h1>
        <p className="subtitle">
          {countLabel(summary.books.length, 'libro', 'libros')} · {countLabel(summary.pages, 'página', 'páginas')} {periodPhrase(summary)}
        </p>
      </header>

      {years.length > 1 && (
        <div className="chips" role="group" aria-label="Periodo">
          {(['all', ...years] as const).map((option) => (
            <button key={option} type="button" className="chip" aria-pressed={option === period} onClick={() => setSelectedPeriod(option)}>
              {option === 'all' ? 'Siempre' : option}
            </button>
          ))}
        </div>
      )}

      <div className="tabs" role="tablist" aria-label="Estadísticas">
        {SECTIONS.map((option) => (
          <button
            key={option.id}
            id={`tab-${option.id}`}
            type="button"
            role="tab"
            className="tab"
            aria-selected={option.id === section}
            aria-controls="stats-panel"
            onClick={() => setSection(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div id="stats-panel" className="stats-panel" role="tabpanel" aria-labelledby={`tab-${section}`}>
        {section === 'resumen' ? <StoryShare summary={summary} /> : <AuthorRanking summary={summary} />}
      </div>
    </main>
  )
}
