import { useState } from 'react'
import { MONTH_NAMES } from '../lib/format'
import type { YearMonth } from '../lib/library'

const YEARS_BACK = 30

interface Props {
  value: YearMonth
  onChange: (value: YearMonth) => void
}

export function FinishDateFields({ value, onChange }: Props) {
  const { year, month } = value
  const [currentYear] = useState(() => new Date().getFullYear())
  const [firstYear] = useState(() => Math.min(year, currentYear - YEARS_BACK))
  const years = Array.from({ length: currentYear - firstYear + 1 }, (_, index) => currentYear - index)

  return (
    <div className="field-row">
      <label className="field field--wide">
        <span>Mes de término (opcional)</span>
        <select value={month ?? ''} onChange={(event) => onChange({ year, month: event.target.value ? Number(event.target.value) : null })}>
          <option value="">Sin mes</option>
          {MONTH_NAMES.map((name, index) => (
            <option key={name} value={index + 1}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Año</span>
        <select value={year} onChange={(event) => onChange({ year: Number(event.target.value), month })}>
          {years.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
