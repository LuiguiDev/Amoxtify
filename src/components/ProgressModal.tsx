import { useState, type CSSProperties } from 'react'
import type { CoverColors } from '../lib/covers'
import { countLabel, formatNumber } from '../lib/format'
import { clampPage } from '../lib/library'
import type { LibraryBook, ProgressEntry } from '../lib/types'
import { CoverPicker } from './CoverPicker'
import { HistoryEditor } from './HistoryEditor'
import { Modal } from './Modal'

interface Props {
  book: LibraryBook
  colors?: CoverColors
  onClose: () => void
  onSave: (page: number) => void
  onFinish: () => void
  onChangeCover: (cover: string | null) => void
  onChangeHistory: (history: ProgressEntry[]) => void
}

export function ProgressModal({ book, colors, onClose, onSave, onFinish, onChangeCover, onChangeHistory }: Props) {
  const [page, setPage] = useState(book.currentPage)
  const [savedPage, setSavedPage] = useState(book.currentPage)
  const [editingHistory, setEditingHistory] = useState(false)
  const [coverError, setCoverError] = useState<string | null>(null)
  const total = book.pages
  const step = (delta: number) => setPage((current) => clampPage(current + delta, total))

  if (savedPage !== book.currentPage) {
    setSavedPage(book.currentPage)
    setPage(book.currentPage)
  }

  return (
    <Modal labelledBy="progress-title" onClose={onClose}>
      <header className="modal-header">
        <p className="eyebrow">{editingHistory ? 'Historial de lectura' : 'Actualizar progreso'}</p>
        <h2 id="progress-title" className="modal-title">
          {book.shortTitle}
        </h2>
        <p className="modal-meta">Página actual: {formatNumber(book.currentPage)}</p>
      </header>

      {editingHistory ? (
        <HistoryEditor book={book} onChange={onChangeHistory} onDone={() => setEditingHistory(false)} />
      ) : (
        <>
          <CoverPicker book={book} size="thumb" colors={colors} onChange={onChangeCover} onError={setCoverError} />
          {coverError && (
            <p className="status" role="alert">
              {coverError}
            </p>
          )}

          <div className="stepper">
            <button type="button" className="icon-btn icon-btn--lg" aria-label="Una página menos" disabled={page <= 0} onClick={() => step(-1)}>
              −
            </button>
            <div className="stepper-value">
              <output className="stepper-number gt gt--blue" htmlFor="progress-page">
                {formatNumber(page)}
              </output>
              {total !== null && <span className="stepper-total">de {formatNumber(total)} páginas</span>}
            </div>
            <button type="button" className="icon-btn icon-btn--lg" aria-label="Una página más" disabled={total !== null && page >= total} onClick={() => step(1)}>
              +
            </button>
          </div>

          {total !== null && (
            <div className="slider">
              <input
                id="progress-page"
                className="range"
                type="range"
                min={0}
                max={total}
                value={page}
                aria-label="Página"
                aria-valuetext={`Página ${page} de ${total}`}
                style={{ '--pct': `${(page / total) * 100}%` } as CSSProperties}
                onChange={(event) => setPage(Number(event.target.value))}
              />
              <div className="slider-labels" aria-hidden>
                <span>0</span>
                <span>{formatNumber(total)}</span>
              </div>
            </div>
          )}

          <button type="button" className="link-btn" onClick={() => setEditingHistory(true)}>
            Historial · {countLabel(book.history.length, 'registro', 'registros')}
          </button>

          <div className="btn-row">
            <button type="button" className="btn btn--ghost" onClick={onFinish}>
              Terminado
            </button>
            <button type="button" className="btn btn--solid" onClick={() => onSave(page)}>
              Actualizar
            </button>
          </div>
        </>
      )}
    </Modal>
  )
}
