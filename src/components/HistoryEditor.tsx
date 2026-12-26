import { useState, type FormEvent } from 'react'
import { formatDate, formatNumber } from '../lib/format'
import { clampPage, todayIso, withEntry } from '../lib/library'
import type { LibraryBook, ProgressEntry } from '../lib/types'

interface Props {
  book: Pick<LibraryBook, 'history' | 'pages'>
  onChange: (history: ProgressEntry[]) => boolean
  onDone: () => void
}

const signed = (n: number) => (n < 0 ? `−${formatNumber(-n)}` : `+${formatNumber(n)}`)

export function HistoryEditor({ book: { history, pages }, onChange, onDone }: Props) {
  const today = todayIso()
  const [date, setDate] = useState(today)
  const [page, setPage] = useState('')

  const add = (event: FormEvent) => {
    event.preventDefault()
    if (onChange(withEntry(history, { date, page: clampPage(Number(page), pages) }))) setPage('')
  }

  return (
    <>
      {history.length ? (
        <ol className="history">
          {history.map((entry, index) => (
            <li key={entry.date} className="history-item">
              <span className="history-date">{formatDate(entry.date)}</span>
              <span className="history-page">pág. {formatNumber(entry.page)}</span>
              <span className="history-delta">{signed(entry.page - (history[index - 1]?.page ?? 0))}</span>
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label={`Quitar el registro del ${formatDate(entry.date)}`}
                onClick={() => onChange(history.filter((saved) => saved.date !== entry.date))}
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M2 2l12 12M14 2L2 14" />
                </svg>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="status">Sin registros. Anota hasta qué página llegaste y cuándo.</p>
      )}

      <form className="add-form" onSubmit={add}>
        <div className="field-row">
          <label className="field">
            <span>Fecha</span>
            <input type="date" required max={today} value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label className="field">
            <span>Llegué a la página</span>
            <input
              type="number"
              inputMode="numeric"
              required
              min={0}
              max={pages ?? undefined}
              value={page}
              onChange={(event) => setPage(event.target.value)}
            />
          </label>
        </div>
        <div className="btn-row">
          <button type="button" className="btn btn--ghost" onClick={onDone}>
            Volver
          </button>
          <button type="submit" className="btn btn--solid">
            Agregar
          </button>
        </div>
      </form>
    </>
  )
}
