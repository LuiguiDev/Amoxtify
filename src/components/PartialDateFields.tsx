import { useState } from 'react'
import { MONTH_NAMES } from '../lib/format'
import { daysInMonth, type PartialDate } from '../lib/library'

const YEARS_BACK = 30

interface Props {
  legend: string
  value: PartialDate
  required?: boolean
  onChange: (value: PartialDate) => void
}

const numberOrNull = (value: string) => (value ? Number(value) : null)

export function PartialDateFields({ legend, value, required = false, onChange }: Props) {
  const { year, month, day } = value
  const [currentYear] = useState(() => new Date().getFullYear())
  const [firstYear] = useState(() => Math.min(year ?? currentYear, currentYear - YEARS_BACK))
  const years = Array.from({ length: currentYear - firstYear + 1 }, (_, index) => currentYear - index)
  const days = year && month ? daysInMonth(year, month) : 0

  const change = (next: PartialDate) => {
    const nextMonth = next.year ? next.month : null
    const lastDay = next.year && nextMonth ? daysInMonth(next.year, nextMonth) : 0
    onChange({ year: next.year, month: nextMonth, day: next.day && lastDay ? Math.min(next.day, lastDay) : null })
  }

  return (
    <fieldset className="date-fields">
      <legend>{legend}</legend>
      <label className="field">
        <span>Día</span>
        <select value={day ?? ''} disabled={!days} onChange={(event) => change({ ...value, day: numberOrNull(event.target.value) })}>
          <option value="">—</option>
          {Array.from({ length: days }, (_, index) => (
            <option key={index} value={index + 1}>
              {index + 1}
            </option>
          ))}
        </select>
      </label>
      <label className="field date-fields-month">
        <span>Mes</span>
        <select value={month ?? ''} disabled={!year} onChange={(event) => change({ ...value, month: numberOrNull(event.target.value) })}>
          <option value="">—</option>
          {MONTH_NAMES.map((name, index) => (
            <option key={name} value={index + 1}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Año</span>
        <select value={year ?? ''} onChange={(event) => change({ ...value, year: numberOrNull(event.target.value) })}>
          {!required && <option value="">—</option>}
          {years.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    </fieldset>
  )
}
