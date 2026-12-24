interface Props {
  onUpdate: () => void
  onDismiss: () => void
}

export function UpdateToast({ onUpdate, onDismiss }: Props) {
  return (
    <div className="glass toast" role="status">
      <span>Hay una versión nueva</span>
      <button type="button" onClick={onUpdate}>
        Actualizar
      </button>
      <button type="button" className="toast-close" aria-label="Más tarde" onClick={onDismiss}>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M2 2l12 12M14 2L2 14" />
        </svg>
      </button>
    </div>
  )
}
