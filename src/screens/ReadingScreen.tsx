import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { BookCard } from '../components/BookCard'
import { ProgressModal } from '../components/ProgressModal'
import { ReadCard } from '../components/ReadCard'
import { useApp } from '../hooks/useApp'
import { coverColorsFor } from '../lib/covers'
import { countLabel, formatNumber } from '../lib/format'
import { sortByLatestProgress } from '../lib/library'

type Section = 'leyendo' | 'leidos'

export function ReadingScreen({ section }: { section: Section }) {
  const { reading, finished, read, readColors, updateProgress, setHistory, finishBook, setToast } = useApp()
  const navigate = useNavigate()
  const orderedReading = useMemo(() => sortByLatestProgress(reading), [reading])
  const colors = useMemo(() => coverColorsFor(orderedReading.map((book) => book.id)), [orderedReading])
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = reading.find((book) => book.id === editingId)

  const sections = [
    { id: 'leyendo', to: '/lecturas', label: 'Leyendo', count: reading.length },
    { id: 'leidos', to: '/lecturas/leidos', label: 'Leídos', count: read.length },
  ]

  const readingList = reading.length ? (
    <ul className="card-list">
      {orderedReading.map((book) => (
        <BookCard key={book.id} book={book} colors={colors.get(book.id)} onUpdate={() => setEditingId(book.id)} />
      ))}
    </ul>
  ) : (
    <div className="glass empty">
      <p>Terminaste todo lo que tenías en curso. Revisa tu resumen en «Estadísticas».</p>
      <Link className="btn btn--outline" to="/agregar">
        Añadir lectura
      </Link>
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
            <ReadCard key={book.id} book={book} colors={readColors.get(book.id)} />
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
          <Link
            key={option.id}
            id={`tab-${option.id}`}
            to={option.to}
            role="tab"
            className="tab"
            aria-selected={option.id === section}
            aria-controls="reading-panel"
          >
            {option.label} <span className="tab-count">{formatNumber(option.count)}</span>
          </Link>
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
            updateProgress(editing.id, page)
            setEditingId(null)
          }}
          onFinish={() => {
            setToast({ message: `Terminaste «${editing.shortTitle}»`, undo: finishBook(editing.id) })
            setEditingId(null)
            navigate(`/lecturas/${editing.id}/calificar`, { state: { fromList: true } })
          }}
          onChangeHistory={(history) => setHistory(editing.id, history)}
        />
      )}
    </main>
  )
}
