import { useEffect } from 'react'

const TOAST_DURATION_MS = 6000

export interface ToastMessage {
  message: string
  undo: () => void
}

interface Props {
  toast: ToastMessage
  onDismiss: () => void
}

export function Toast({ toast, onDismiss }: Props) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, TOAST_DURATION_MS)
    return () => clearTimeout(timer)
  }, [toast, onDismiss])

  return (
    <div className="glass toast" role="status">
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={() => {
          toast.undo()
          onDismiss()
        }}
      >
        Deshacer
      </button>
    </div>
  )
}
