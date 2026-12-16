import { useMemo, useState } from 'react'
import { periodRange, yearlyTotals, type ReadingSummary } from '../lib/stats'
import type { LibraryBook } from '../lib/types'
import { StoryShare } from './StoryShare'
import { TrendStory } from './TrendStory'
import type { ChartMetric } from './YearChart'

const METRICS: { id: ChartMetric; label: string }[] = [
  { id: 'books', label: 'Libros' },
  { id: 'pages', label: 'Páginas' },
  { id: 'both', label: 'Ambos' },
]

export function YearTrend({ books, summary }: { books: LibraryBook[]; summary: ReadingSummary }) {
  const years = useMemo(() => yearlyTotals(books), [books])
  const [metric, setMetric] = useState<ChartMetric>('books')
  const { period, from, to } = summary

  return (
    <>
      <div className="segmented" role="group" aria-label="Datos de la gráfica">
        {METRICS.map((option) => (
          <button key={option.id} type="button" aria-pressed={option.id === metric} onClick={() => setMetric(option.id)}>
            {option.label}
          </button>
        ))}
      </div>

      <StoryShare
        fileName={`mis-lecturas-por-ano-${period === 'all' ? `${from}-${to}` : period}.png`}
        title={`Mis lecturas año con año ${period === 'all' ? periodRange(summary) : period}`}
      >
        {(ref) => <TrendStory ref={ref} summary={summary} years={years} metric={metric} />}
      </StoryShare>
    </>
  )
}
