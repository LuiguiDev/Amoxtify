import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useOutlet } from 'react-router'
import { BookCover } from '../components/BookCover'
import { detailsFormFromDraft } from '../components/bookDetails'
import { BookDetailsForm } from '../components/BookDetailsForm'
import { useApp } from '../hooks/useApp'
import { countLabel, formatNumber } from '../lib/format'
import { shortTitle } from '../lib/goodreads'
import { createBook, isSameBook, newBookId } from '../lib/library'
import { MIN_QUERY_LENGTH, searchBooks } from '../lib/openLibrary'
import type { BookCandidate, BookDraft } from '../lib/types'

const SEARCH_DELAY_MS = 350

interface Search {
  query: string
  results: BookCandidate[] | null
}

const EMPTY_BOOK = { title: '', author: '', isbn: null, isbn13: null, coverId: null, pages: null }

function searchStatus(query: string, search: Search | null): string | null {
  if (query.length < MIN_QUERY_LENGTH) return null
  if (search?.query !== query) return 'Buscando…'
  if (!search.results) return 'No se pudo conectar con Open Library. Revisa tu conexión.'
  return search.results.length ? countLabel(search.results.length, 'resultado', 'resultados') : `Sin resultados para «${query}».`
}

export function AddBookDetailsScreen() {
  const { authors, startReading, setToast } = useApp()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [initialValue] = useState(() => detailsFormFromDraft({ ...(state?.draft ?? EMPTY_BOOK), id: newBookId() }))

  return (
    <BookDetailsForm
      initialValue={initialValue}
      authors={authors}
      cancelLabel="Atrás"
      submitLabel="Añadir"
      onCancel={() => (state?.draft ? navigate(-1) : navigate('/agregar', { replace: true }))}
      onSubmit={({ draft, currentPage, cover }) => {
        const book = createBook(draft)
        setToast({ message: `Añadiste «${book.shortTitle}»`, undo: startReading(book, currentPage, cover) })
        navigate('/lecturas', { replace: true })
      }}
    />
  )
}

export function AddBookScreen() {
  const app = useApp()
  const details = useOutlet(app)
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState<Search | null>(null)
  const trimmed = query.trim()
  const searchable = trimmed.length >= MIN_QUERY_LENGTH
  const pending = searchable && search?.query !== trimmed
  const results = searchable ? search?.results : null
  const status = searchStatus(trimmed, search)
  const searching = !details

  useEffect(() => {
    if (searching) inputRef.current?.focus()
  }, [searching])

  useEffect(() => {
    if (!searchable) return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      searchBooks(trimmed, controller.signal)
        .then((found) => setSearch({ query: trimmed, results: found }))
        .catch(() => {
          if (!controller.signal.aborted) setSearch({ query: trimmed, results: null })
        })
    }, SEARCH_DELAY_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [searchable, trimmed])

  const select = (draft: Omit<BookDraft, 'id'>) => navigate('detalles', { state: { draft } })

  return (
    <main className="screen">
      <header className="screen-header">
        <p className="eyebrow">Añadir lectura</p>
        <h1 className="display gt gt--light">{searching ? '¿Qué estás leyendo?' : 'Detalles del libro'}</h1>
        {searching && <p className="subtitle">Busca por título, autor o ISBN en Open Library.</p>}
      </header>

      {details ?? (
        <>
          <label className="search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              ref={inputRef}
              type="search"
              value={query}
              placeholder="Título, autor o ISBN"
              aria-label="Buscar libro"
              autoComplete="off"
              enterKeyHint="search"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>

          {status && (
            <p className="status" role="status">
              {status}
            </p>
          )}

          {results && results.length > 0 && (
            <ul className="results" aria-busy={pending}>
              {results.map((candidate) => {
                const alreadyReading = app.reading.some((book) => isSameBook(book, candidate))
                return (
                  <li key={candidate.key}>
                    <button type="button" className="result" disabled={alreadyReading} onClick={() => select(candidate)}>
                      <span aria-hidden>
                        <BookCover book={{ ...candidate, id: candidate.key, shortTitle: shortTitle(candidate.title) }} size="thumb" photo />
                      </span>
                      <span className="result-info">
                        <span className="result-title clamp">{candidate.title}</span>
                        <span className="result-meta">{[candidate.author, candidate.year].filter(Boolean).join(' · ')}</span>
                        <span className="result-meta">
                          {alreadyReading ? 'Ya lo estás leyendo' : candidate.pages ? `${formatNumber(candidate.pages)} páginas` : 'Páginas sin registrar'}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          <button type="button" className="link-btn" onClick={() => select({ ...EMPTY_BOOK, title: searchable ? trimmed : '' })}>
            ¿No lo encuentras? Añádelo a mano
          </button>
        </>
      )}
    </main>
  )
}
