import type { Ref } from 'react'
import { STORY_BRAND } from '../config'
import { formatNumber } from '../lib/format'
import { periodPhrase, periodRange, type ReadingSummary, type YearTotals } from '../lib/stats'
import { StoryProfile } from './StoryProfile'
import { YearChart, type ChartMetric } from './YearChart'

const TITLES: Record<ChartMetric, string> = {
  books: 'Libros leídos por año',
  pages: 'Páginas leídas por año',
  both: 'Libros y páginas por año',
}

interface Props {
  summary: ReadingSummary
  years: YearTotals[]
  metric: ChartMetric
  ref?: Ref<HTMLDivElement>
}

export function TrendStory({ summary, years, metric, ref }: Props) {
  const { period, books, pages } = summary
  const range = periodRange({ from: years[0]?.year ?? summary.from, to: years.at(-1)?.year ?? summary.to })

  return (
    <div ref={ref} className="story trend-story bg">
      <StoryProfile />

      {years.length > 0 && (
        <div className="trend-chart">
          <p className="story-label">{TITLES[metric]}</p>
          <YearChart years={years} metric={metric} selected={period === 'all' ? null : period} />
        </div>
      )}

      <div className="glass story-card trend-card">
        <div className="story-card-body">
          <p className="story-eyebrow">He leído {periodPhrase(summary)}</p>
          <div className="trend-totals">
            {metric !== 'pages' && (
              <div className="trend-total">
                <p className="trend-total-number gt gt--gold">{formatNumber(books.length)}</p>
                <p className="trend-total-unit">{books.length === 1 ? 'libro' : 'libros'}</p>
              </div>
            )}
            {metric !== 'books' && (
              <div className="trend-total">
                <p className="trend-total-number gt gt--pink">{formatNumber(pages)}</p>
                <p className="trend-total-unit">{pages === 1 ? 'página' : 'páginas'}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="glass story-footer">
        {STORY_BRAND} · {range} en libros
      </p>
    </div>
  )
}
