import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { BookCard } from '../components/BookCard'
import { PeriodChips } from '../components/PeriodChips'
import { ProgressModal } from '../components/ProgressModal'
import { ReadCard } from '../components/ReadCard'
import { SearchField } from '../components/SearchField'
import { useApp } from '../hooks/useApp'
import { coverColorsFor } from '../lib/covers'
import { countLabel, formatNumber } from '../lib/format'
import { sortByLatestProgress } from '../lib/library'
import { filterFinished } from '../lib/readSearch'
import type { Period } from '../lib/stats'

type Section = 'leyendo' | 'leidos'

const focusSearch = (input: HTMLInputElement | null) => input?.focus()

export function ReadingScreen({ section }: { section: Section }) {
  const { reading, finished, read, readColors, updateProgress, setHistory, finishBook, setToast } = useApp()
  const navigate = useNavigate()
  const orderedReading = useMemo(() => sortByLatestProgress(reading), [reading])
  const colors = useMemo(() => coverColorsFor(orderedReading.map((book) => book.id)), [orderedReading])
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = reading.find((book) => book.id === editingId)
  const [searchOpen, setSearchOpen] = useState(false)
  const searchToggle = useRef<HTMLButtonElement>(null)
  const [query, setQuery] = useState('')
  const [period, setPeriod] = useState<Period>('all')
  const canSearch = section === 'leidos' && finished.length > 0
  const searching = canSearch && searchOpen
  const results = searching ? filterFinished(finished, query, period) : finished
  const years = finished.map(({ year }) => year)
  const showYears = searching && years.length > 1

  const resetSearch = () => {
    setSearchOpen(false)
    setQuery('')
    setPeriod('all')
  }

  if (searchOpen && !canSearch) resetSearch()

  const closeSearch = () => {
    resetSearch()
    searchToggle.current?.focus()
  }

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
      <p>
        {read.length
          ? 'Terminaste todo lo que tenías en curso. Revisa tu resumen en «Estadísticas».'
          : 'Aún no tienes lecturas. Añade el libro que estás leyendo.'}
      </p>
      <Link className="btn btn--outline" to="/agregar">
        Añadir lectura
      </Link>
    </div>
  )

  const readList = results.length ? (
    results.map(({ year, books }) => (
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
  ) : searching ? (
    <div className="glass empty" role="status">
      <p>No encontramos libros con esta búsqueda. Prueba otro {period === 'all' ? 'título o autor' : 'título, autor o año'}.</p>
    </div>
  ) : (
    <div className="glass empty">
      <p>Aún no terminas ningún libro. Cuando marques uno como «Terminado» aparecerá aquí.</p>
      <Link className="btn btn--outline" to="/agregar" state={{ finished: true }}>
        Añadir uno que ya leí
      </Link>
    </div>
  )

  return (
    <main className="screen">
      <header
        className="screen-header reading-header"
        onKeyDown={(event) => {
          if (!searching || event.key !== 'Escape') return
          const target = event.target
          if (target instanceof HTMLInputElement && target.type === 'search' && query) return
          event.preventDefault()
          closeSearch()
        }}
      >
        <div className="reading-header-row">
          <h1 className={searching ? 'visually-hidden' : 'display gt gt--light'}>Lecturas</h1>
          {canSearch && (
            <>
              <div id="read-search" className="read-search" role="search" aria-label="Leídos" hidden={!searching}>
                {searching && (
                  <SearchField
                    ref={focusSearch}
                    value={query}
                    label="Buscar por título o autor"
                    placeholder="Título o autor"
                    onChange={setQuery}
                  />
                )}
              </div>
              <button
                ref={searchToggle}
                type="button"
                className="icon-btn read-search-toggle"
                aria-label={searching ? 'Cerrar búsqueda' : 'Buscar en Leídos'}
                aria-expanded={searching}
                aria-controls="read-search"
                onClick={() => {
                  if (searching) closeSearch()
                  else setSearchOpen(true)
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
              </button>
            </>
          )}
        </div>
        {showYears && <PeriodChips years={years} value={period} label="Año de lectura" allLabel="Todos" onChange={setPeriod} />}
      </header>

      <div className="tabs" role="tablist" aria-label="Lecturas" hidden={showYears}>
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
            navigate(`/lecturas/${editing.id}/editar`, { state: { fromList: true, backLabel: 'Lecturas', thenShare: true } })
          }}
          onChangeHistory={(history) => setHistory(editing.id, history)}
        />
      )}
    </main>
  )
}
