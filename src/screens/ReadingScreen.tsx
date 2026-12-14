import { useMemo, useState } from 'react'
import { BookCard } from '../components/BookCard'
import { EditEditionModal } from '../components/EditEditionModal'
import { EditReadModal } from '../components/EditReadModal'
import { ProgressModal } from '../components/ProgressModal'
import { ReadCard } from '../components/ReadCard'
import { coverColorsFor } from '../lib/covers'
import { countLabel, formatNumber } from '../lib/format'
import type { BookOverride, LibraryBook, ProgressEntry } from '../lib/types'

type Section = 'leyendo' | 'leidos'

interface Props {
  reading: LibraryBook[]
  finished: { year: number; books: LibraryBook[] }[]
  authors: string[]
  onUpdateProgress: (id: string, page: number) => void
  onFinish: (book: LibraryBook) => void
  onChangeCover: (id: string, cover: string | null) => void
  onChangeHistory: (id: string, history: ProgressEntry[]) => void
  onEditBook: (id: string, patch: BookOverride) => void
  onRemove: (book: LibraryBook) => void
  onAdd: () => void
}

export function ReadingScreen({ reading, finished, authors, onUpdateProgress, onFinish, onChangeCover, onChangeHistory, onEditBook, onRemove, onAdd }: Props) {
  const read = useMemo(() => finished.flatMap((group) => group.books), [finished])
  const colors = useMemo(() => coverColorsFor(reading.map((book) => book.id)), [reading])
  const readColors = useMemo(() => coverColorsFor(read.map((book) => book.id)), [read])
  const [section, setSection] = useState<Section>('leyendo')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingEditionId, setEditingEditionId] = useState<string | null>(null)
  const [editingReadId, setEditingReadId] = useState<string | null>(null)
  const editing = reading.find((book) => book.id === editingId)
  const editingEdition = reading.find((book) => book.id === editingEditionId)
  const editingRead = read.find((book) => book.id === editingReadId)

  const sections: { id: Section; label: string; count: number }[] = [
    { id: 'leyendo', label: 'Leyendo', count: reading.length },
    { id: 'leidos', label: 'Leídos', count: read.length },
  ]

  const readingList = reading.length ? (
    <ul className="card-list">
      {reading.map((book) => (
        <BookCard key={book.id} book={book} colors={colors.get(book.id)} onUpdate={() => setEditingId(book.id)} onEditEdition={() => setEditingEditionId(book.id)} />
      ))}
    </ul>
  ) : (
    <div className="glass empty">
      <p>Terminaste todo lo que tenías en curso. Revisa tu resumen en «Estadísticas».</p>
      <button type="button" className="btn btn--outline" onClick={onAdd}>
        Añadir lectura
      </button>
    </div>
  )

  const readList = finished.length ? (
    finished.map(({ year, books }) => (
      <section key={year} className="read-year" aria-labelledby={`read-${year}`}>
        <h2 id={`read-${year}`} className="read-year-header">
          <span className="read-year-title">{year}</span>
          <span className="read-year-count">{countLabel(books.length, 'libro', 'libros')}</span>
        </h2>
        <ul className="read-list">
          {books.map((book) => (
            <ReadCard key={book.id} book={book} colors={readColors.get(book.id)} onEdit={() => setEditingReadId(book.id)} />
          ))}
        </ul>
      </section>
    ))
  ) : (
    <div className="glass empty">
      <p>Aún no terminas ningún libro. Cuando marques uno como «Terminado» aparecerá aquí.</p>
    </div>
  )

  return (
    <main className="screen">
      <header className="screen-header">
        <h1 className="display gt gt--light">Lecturas</h1>
      </header>

      <div className="tabs" role="tablist" aria-label="Lecturas">
        {sections.map((option) => (
          <button
            key={option.id}
            id={`tab-${option.id}`}
            type="button"
            role="tab"
            className="tab"
            aria-selected={option.id === section}
            aria-controls="reading-panel"
            onClick={() => setSection(option.id)}
          >
            {option.label} <span className="tab-count">{formatNumber(option.count)}</span>
          </button>
        ))}
      </div>

      <div id="reading-panel" className="reading-panel" role="tabpanel" aria-labelledby={`tab-${section}`}>
        {section === 'leyendo' ? readingList : readList}
      </div>

      {editing && (
        <ProgressModal
          key={editing.id}
          book={editing}
          onClose={() => setEditingId(null)}
          onSave={(page) => {
            onUpdateProgress(editing.id, page)
            setEditingId(null)
          }}
          onFinish={() => {
            onFinish(editing)
            setEditingId(null)
          }}
          onChangeHistory={(history) => onChangeHistory(editing.id, history)}
        />
      )}

      {editingEdition && (
        <EditEditionModal
          key={editingEdition.id}
          book={editingEdition}
          authors={authors}
          onClose={() => setEditingEditionId(null)}
          onSave={(patch) => onEditBook(editingEdition.id, patch)}
          onUpdateProgress={(page) => onUpdateProgress(editingEdition.id, page)}
          onChangeCover={(cover) => onChangeCover(editingEdition.id, cover)}
        />
      )}

      {editingRead && (
        <EditReadModal
          key={editingRead.id}
          book={editingRead}
          colors={readColors.get(editingRead.id)}
          onClose={() => setEditingReadId(null)}
          onSave={(patch) => {
            if (Object.keys(patch).length) onEditBook(editingRead.id, patch)
            setEditingReadId(null)
          }}
          onChangeCover={(cover) => onChangeCover(editingRead.id, cover)}
          onRemove={() => {
            onRemove(editingRead)
            setEditingReadId(null)
          }}
        />
      )}
    </main>
  )
}
