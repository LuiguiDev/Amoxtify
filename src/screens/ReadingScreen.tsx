import { useMemo, useState } from 'react'
import { BookCard } from '../components/BookCard'
import { ProgressModal } from '../components/ProgressModal'
import { coverColorsFor } from '../lib/covers'
import { countLabel } from '../lib/format'
import type { LibraryBook, ProgressEntry } from '../lib/types'

interface Props {
  reading: LibraryBook[]
  onUpdateProgress: (id: string, page: number) => void
  onFinish: (book: LibraryBook) => void
  onChangeCover: (id: string, cover: string | null) => void
  onChangeHistory: (id: string, history: ProgressEntry[]) => void
  onAdd: () => void
}

export function ReadingScreen({ reading, onUpdateProgress, onFinish, onChangeCover, onChangeHistory, onAdd }: Props) {
  const colors = useMemo(() => coverColorsFor(reading.map((book) => book.id)), [reading])
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = reading.find((book) => book.id === editingId)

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
        <div className="glass empty">
          <p>Terminaste todo lo que tenías en curso. Revisa tu resumen en «Estadísticas».</p>
          <button type="button" className="btn btn--outline" onClick={onAdd}>
            Añadir lectura
          </button>
        </div>
      )}

      {editing && (
        <ProgressModal
          key={editing.id}
          book={editing}
          colors={colors.get(editing.id)}
          onClose={() => setEditingId(null)}
          onSave={(page) => {
            onUpdateProgress(editing.id, page)
            setEditingId(null)
          }}
          onFinish={() => {
            onFinish(editing)
            setEditingId(null)
          }}
          onChangeCover={(cover) => onChangeCover(editing.id, cover)}
          onChangeHistory={(history) => onChangeHistory(editing.id, history)}
        />
      )}
    </main>
  )
}
