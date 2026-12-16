import type { CSSProperties, ReactNode } from 'react'
import { formatNumber } from '../lib/format'
import type { YearTotals } from '../lib/stats'

export type ChartMetric = 'books' | 'pages' | 'both'

type Series = Exclude<ChartMetric, 'both'>

const WIDTH = 920
const HEIGHT = 480
const HEADROOM = 40

const UNITS: Record<Series, [string, string]> = { books: ['libro', 'libros'], pages: ['página', 'páginas'] }

interface Props {
  years: YearTotals[]
  metric: ChartMetric
  selected: number | null
}

function Layer({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg className={`year-chart-layer ${className}`} width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fill="none" stroke="currentColor" aria-hidden>
      {children}
    </svg>
  )
}

export function YearChart({ years, metric, selected }: Props) {
  const shown: Series[] = metric === 'both' ? ['books', 'pages'] : [metric]
  const column = WIDTH / years.length
  const series = shown.map((key) => {
    const max = Math.max(1, ...years.map((year) => year[key]))
    const points = years.map((year, index) => ({ year: year.year, x: (index + 0.5) * column, y: HEIGHT - (year[key] / max) * (HEIGHT - HEADROOM) }))
    return { key, points }
  })
  const highlighted = series.flatMap((line) => line.points.filter((point) => point.year === selected))

  return (
    <figure className="year-chart" style={{ '--columns': years.length } as CSSProperties}>
      <div className="year-chart-plot">
        <Layer className="year-chart-axes">
          <path d={`M0 0V${HEIGHT}H${WIDTH}`} strokeWidth={3} strokeOpacity={0.45} />
          {highlighted.length > 0 && (
            <path
              d={`M${highlighted[0].x} ${Math.min(...highlighted.map((point) => point.y))}V${HEIGHT}`}
              strokeWidth={3}
              strokeOpacity={0.4}
              strokeDasharray="3 12"
              strokeLinecap="round"
            />
          )}
        </Layer>
        {series.toReversed().map(({ key, points }) => (
          <Layer key={key} className={`year-chart-series--${key}`}>
            <polyline
              points={points.map((point) => `${point.x},${point.y}`).join(' ')}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {points.map((point) => (
              <g key={point.year} fill="currentColor" stroke="none">
                {point.year === selected && <circle cx={point.x} cy={point.y} r={34} fillOpacity={0.25} />}
                <circle cx={point.x} cy={point.y} r={point.year === selected ? 18 : 13} />
              </g>
            ))}
          </Layer>
        ))}
      </div>
      <ol className="year-chart-years">
        {years.map((year) => (
          <li key={year.year} className="year-chart-year" aria-current={year.year === selected || undefined}>
            <span className="year-chart-label">{year.year}</span>
            {shown.map((key) => (
              <span key={key} className={`year-chart-value year-chart-value--${key} gt ${key === 'books' ? 'gt--gold' : 'gt--pink'}`}>
                {formatNumber(year[key])}
                <span className="visually-hidden"> {UNITS[key][year[key] === 1 ? 0 : 1]}</span>
              </span>
            ))}
          </li>
        ))}
      </ol>
    </figure>
  )
}
