import { useMemo, useState } from 'react'
import { AuthorRanking } from '../components/AuthorRanking'
import { Story } from '../components/Story'
import { StoryShare } from '../components/StoryShare'
import { YearTrend } from '../components/YearTrend'
import { countLabel } from '../lib/format'
import { periodPhrase, periodRange, readingSummary, readingYears, type Period } from '../lib/stats'
import type { LibraryBook } from '../lib/types'

type Section = 'resumen' | 'evolucion' | 'autores'

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'evolucion', label: 'Evolución' },
  { id: 'autores', label: 'Autores' },
]

export function StatsScreen({ books }: { books: LibraryBook[] }) {
  const years = useMemo(() => readingYears(books), [books])
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('all')
  const period = selectedPeriod === 'all' || years.includes(selectedPeriod) ? selectedPeriod : 'all'
  const summary = useMemo(() => readingSummary(books, period), [books, period])
  const [section, setSection] = useState<Section>('resumen')
  const { from, to } = summary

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
        {section === 'resumen' && (
          <StoryShare
            fileName={period === 'all' ? `mis-libros-${from}-${to}.png` : `mi-ano-en-libros-${period}.png`}
            title={period === 'all' ? `Mis libros ${periodRange(summary)}` : `Mi año en libros ${period}`}
          >
            {(ref) => <Story ref={ref} summary={summary} />}
          </StoryShare>
        )}
        {section === 'evolucion' && <YearTrend books={books} summary={summary} />}
        {section === 'autores' && <AuthorRanking summary={summary} />}
      </div>
    </main>
  )
}
