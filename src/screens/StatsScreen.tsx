import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { AuthorRanking } from '../components/AuthorRanking'
import { PeriodChips } from '../components/PeriodChips'
import { ProfileSection } from '../components/ProfileSection'
import { Story } from '../components/Story'
import { StoryShare } from '../components/StoryShare'
import { YearTrend } from '../components/YearTrend'
import { useApp } from '../hooks/useApp'
import { countLabel } from '../lib/format'
import { periodRange, readingSummary, readingYears, type Period } from '../lib/stats'

type Section = 'resumen' | 'evolucion' | 'autores'

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'evolucion', label: 'Evolución' },
  { id: 'autores', label: 'Autores' },
]

export function StatsScreen({ section }: { section: Section }) {
  const { books, read } = useApp()
  const years = useMemo(() => readingYears(books), [books])
  const [params, setParams] = useSearchParams()
  const selectedYear = Number(params.get('anio'))
  const period: Period = years.includes(selectedYear) ? selectedYear : 'all'
  const summary = useMemo(() => readingSummary(books, period), [books, period])
  const { from, to } = summary
  const notice =
    (section === 'evolucion' ? read.length === 0 : summary.books.length === 0)
      ? 'Cuando añadas más libros podrás ver tus estadísticas'
      : section === 'evolucion' && years.length < 2
        ? 'Aquí verás tu evolución año con año cuando tengas lecturas en más de un año'
        : null

  return (
    <main className="screen">
      <ProfileSection />

      <div className="section">
        <div className="section-header">
          <h2 className="eyebrow">Estadísticas</h2>
          <p className="section-note">
            {countLabel(summary.books.length, 'libro', 'libros')} · {countLabel(summary.pages, 'página', 'páginas')}
          </p>
        </div>

        <PeriodChips
          years={years}
          value={period}
          label="Periodo"
          allLabel="Siempre"
          onChange={(option) => setParams(option === 'all' ? {} : { anio: String(option) }, { replace: true, preventScrollReset: true })}
        />
      </div>

      <div className="tabs" role="tablist" aria-label="Estadísticas">
        {SECTIONS.map((option) => (
          <Link
            key={option.id}
            id={`tab-${option.id}`}
            to={{ pathname: option.id === 'resumen' ? '/estadisticas' : `/estadisticas/${option.id}`, search: params.toString() }}
            role="tab"
            className="tab"
            aria-selected={option.id === section}
            aria-controls="stats-panel"
            preventScrollReset
          >
            {option.label}
          </Link>
        ))}
      </div>

      <div id="stats-panel" className="stats-panel" role="tabpanel" aria-labelledby={`tab-${section}`}>
        {notice ? (
          <p className="glass empty">{notice}</p>
        ) : (
          <>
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
          </>
        )}
      </div>
    </main>
  )
}
