import type { Period } from '../lib/stats'

interface Props {
  years: number[]
  value: Period
  label: string
  allLabel: string
  onChange: (period: Period) => void
}

export function PeriodChips({ years, value, label, allLabel, onChange }: Props) {
  if (years.length < 2) return null

  return (
    <div className="chips" role="group" aria-label={label}>
      {(['all', ...years] as const).map((option) => (
        <button key={option} type="button" className="chip" aria-pressed={option === value} onClick={() => onChange(option)}>
          {option === 'all' ? allLabel : option}
        </button>
      ))}
    </div>
  )
}
