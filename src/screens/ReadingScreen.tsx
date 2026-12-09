import { useEffect, useMemo, useState } from 'react'
import { BookCard } from '../components/BookCard'
import { ProgressModal } from '../components/ProgressModal'
import { coverColorsFor } from '../lib/covers'
import { countLabel } from '../lib/format'
import { currentlyReading } from '../lib/library'
import type { LibraryBook } from '../lib/types'

interface Props {
  books: LibraryBook[]
  onUpdateProgress: (id: string, page: number) => void
  onFinish: (id: string) => () => void
}

interface Toast {
  title: string
  undo: () => void
}

export function ReadingScreen({ books, onUpdateProgress, onFinish }: Props) {
  const reading = useMemo(() => currentlyReading(books), [books])
  const colors = useMemo(() => coverColorsFor(reading.map((book) => book.id)), [reading])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)
  const editing = reading.find((book) => book.id === editingId)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(timer)
  }, [toast])

  const finish = (book: LibraryBook) => {
    setToast({ title: book.shortTitle, undo: onFinish(book.id) })
    setEditingId(null)
  }

  return (
    <main className="screen">
      <header className="screen-header">
        <p className="eyebrow">Registro de lecturas</p>
        <h1 className="display gt gt--light">Leyendo actualmente</h1>
        <p className="subtitle">{reading.length ? `${countLabel(reading.length, 'libro', 'libros')} en curso` : 'Ningún libro en curso'}</p>
      </header>

      {reading.length ? (
        <ul className="card-list">
          {reading.map((book) => (
            <BookCard key={book.id} book={book} colors={colors.get(book.id)} onUpdate={() => setEditingId(book.id)} />
          ))}
        </ul>
      ) : (
        <p className="glass empty">Terminaste todo lo que tenías en curso. Revisa tu resumen en «Mi año».</p>
      )}

      {editing && (
        <ProgressModal
          key={editing.id}
          book={editing}
          onClose={() => setEditingId(null)}
          onSave={(page) => {
            onUpdateProgress(editing.id, page)
            setEditingId(null)
          }}
          onFinish={() => finish(editing)}
        />
      )}

      {toast && (
        <div className="glass toast" role="status">
          <span>Terminaste «{toast.title}»</span>
          <button
            type="button"
            onClick={() => {
              toast.undo()
              setToast(null)
            }}
          >
            Deshacer
          </button>
        </div>
      )}
    </main>
  )
}
