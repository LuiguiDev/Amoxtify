import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { formatNumber } from '../lib/format'
import { clampPage } from '../lib/library'
import type { LibraryBook } from '../lib/types'

interface Props {
  book: LibraryBook
  onClose: () => void
  onSave: (page: number) => void
  onFinish: () => void
}

export function ProgressModal({ book, onClose, onSave, onFinish }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedBackdrop = useRef(false)
  const [page, setPage] = useState(book.currentPage)
  const total = book.pages
  const step = (delta: number) => setPage((current) => clampPage(current + delta, total))

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const onPointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    pressedBackdrop.current = event.target === event.currentTarget
  }

  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (pressedBackdrop.current && event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="progress-title"
      onClose={onClose}
      onPointerDown={onPointerDown}
      onClick={onClick}
    >
      <div className="modal-body">
        <button type="button" className="icon-btn modal-close" aria-label="Cerrar" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M2 2l12 12M14 2L2 14" />
          </svg>
        </button>

        <header className="modal-header">
          <p className="eyebrow">Actualizar progreso</p>
          <h2 id="progress-title" className="modal-title">
            {book.shortTitle}
          </h2>
          <p className="modal-meta">Página actual: {formatNumber(book.currentPage)}</p>
        </header>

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

        <div className="btn-row">
          <button type="button" className="btn btn--ghost" onClick={onFinish}>
            Terminado
          </button>
          <button type="button" className="btn btn--solid" onClick={() => onSave(page)}>
            Actualizar
          </button>
        </div>
      </div>
    </dialog>
  )
}
