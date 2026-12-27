import { useState, type CSSProperties } from 'react'
import { useSaveError } from '../hooks/useSaveError'
import { Modal } from './Modal'

interface Props {
  title: string
  onRemove: () => void
}

/** "Eliminar libro" asks for confirmation in a modal before removing. */
export function RemoveBookButton({ title, onRemove }: Props) {
  const [confirming, setConfirming] = useState(false)
  const { error, attempt } = useSaveError()

  return (
    <>
      <button type="button" className="btn btn--danger" onClick={() => setConfirming(true)}>
        Eliminar libro
      </button>

      {confirming && (
        <Modal labelledBy="remove-title" onClose={() => setConfirming(false)}>
          <header className="modal-header">
            <p className="eyebrow">Eliminar libro</p>
            <h2 id="remove-title" className="modal-title clamp" style={{ '--lines': 3 } as CSSProperties}>
              ¿Eliminar «{title}»?
            </h2>
            <p className="modal-meta">Se quitará de tus lecturas y de tus estadísticas.</p>
          </header>

          {error && (
            <p className="status" role="alert">
              {error}
            </p>
          )}

          <div className="btn-row">
            <button type="button" className="btn btn--muted" onClick={() => setConfirming(false)}>
              Cancelar
            </button>
            <button type="button" className="btn btn--danger" onClick={() => attempt(onRemove)}>
              Eliminar
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
