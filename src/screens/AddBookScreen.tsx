import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useOutlet } from 'react-router'
import { BackLink } from '../components/BackLink'
import { BookCover } from '../components/BookCover'
import { detailsFormFromDraft } from '../components/bookDetails'
import { ReadForm } from '../components/ReadForm'
import { reviewDates, type ReviewValue } from '../components/review'
import { SearchField } from '../components/SearchField'
import { useApp } from '../hooks/useApp'
import { countLabel } from '../lib/format'
import { shortTitle } from '../lib/goodreads'
import { asFinished, createBook, isSameBook, newBookId, NO_DATE, todayIso } from '../lib/library'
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
  const { authors, addBook, setToast } = useApp()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [initialEdition] = useState(() => detailsFormFromDraft({ ...(state?.draft ?? EMPTY_BOOK), id: newBookId() }))
  const [initialReview] = useState<ReviewValue>(() => ({ rating: 0, start: NO_DATE, finish: { year: new Date().getFullYear(), month: null, day: null }, opinion: '' }))
  const [finished, setFinished] = useState(Boolean(state?.finished))

  return (
    <>
      <ReadForm
        review={finished}
        steps
        intro={
          <div className="segmented" role="group" aria-label="Estado de lectura">
            <button type="button" aria-pressed={!finished} onClick={() => setFinished(false)}>
              Leyendo
            </button>
            <button type="button" aria-pressed={finished} onClick={() => setFinished(true)}>
              Ya lo leí
            </button>
          </div>
        }
        initialEdition={initialEdition}
        initialReview={initialReview}
        authors={authors}
        submitLabel="Añadir"
        secondaryLabel="Cancelar"
        onSecondary={() => (state?.draft ? navigate(-1) : navigate('/agregar', { replace: true }))}
        onSubmit={({ draft, currentPage, cover }, review) => {
          const started = createBook(draft)
          const { dateStarted, dateRead } = reviewDates(review, todayIso())
          const book = finished ? asFinished(started, dateRead, review.rating || null, dateStarted) : started
          const undo = finished ? addBook(book, 0, cover, review.opinion) : addBook(book, currentPage, cover)
          setToast({ message: `Añadiste «${book.shortTitle}»`, undo })
          const target = finished ? `/lecturas/${book.id}/compartir` : '/lecturas'
          if (state?.step === 'resena') {
            // The review step is its own history entry. Leave both steps before going on, so neither back nor
            // forward from "Compartir" reopens this form: pushing from the previous screen drops them.
            const behind = Number(window.history.state?.idx) >= 2
            window.addEventListener('popstate', () => navigate(target, { replace: !behind }), { once: true })
            navigate(behind ? -2 : -1)
          } else navigate(target, { replace: true })
        }}
      />
    </>
  )
}

export function AddBookScreen() {
  const app = useApp()
  const { state } = useLocation()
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

  const select = (draft: Omit<BookDraft, 'id'>) => navigate('detalles', { state: { draft, finished: state?.finished } })

  return (
    <main className="screen">
      {details && <BackLink label={state?.step === 'resena' ? 'Edición' : 'Buscar'} onClick={() => (state?.draft || state?.step ? navigate(-1) : navigate('/agregar', { replace: true }))} />}
      <header className="screen-header">
        <p className="eyebrow">Añadir lectura</p>
        <h1 className="display gt gt--light">{searching ? '¿Qué libro quieres añadir?' : 'Detalles del libro'}</h1>
        {searching && <p className="subtitle">Busca por título, autor o ISBN en Open Library.</p>}
      </header>

      {details ?? (
        <>
          <SearchField ref={inputRef} value={query} label="Buscar libro" placeholder="Título, autor o ISBN" onChange={setQuery} />

          {status && (
            <p className="status" role="status">
              {status}
            </p>
          )}

          {results && results.length > 0 && (
            <ul className="results search-results" aria-busy={pending}>
              {results.map((candidate) => {
                const alreadyReading = app.reading.some((book) => isSameBook(book, candidate))
                const alreadyRead = app.read.some((book) => isSameBook(book, candidate))
                return (
                  <li key={candidate.key} className="glass result-card">
                    <button type="button" className="result" disabled={alreadyReading} onClick={() => select(candidate)}>
                      <span aria-hidden>
                        <BookCover book={{ ...candidate, id: candidate.key, shortTitle: shortTitle(candidate.title) }} size="thumb" photo />
                      </span>
                      <span className="result-info">
                        <span className="result-title clamp">{candidate.title}</span>
                        <span className="result-meta">{[candidate.author, candidate.year].filter(Boolean).join(' · ')}</span>
                        <span className="result-meta">
                          {alreadyReading
                            ? 'Ya lo estás leyendo'
                            : alreadyRead
                              ? 'Ya está en «Leídos»'
                              : candidate.pages
                                ? countLabel(candidate.pages, 'página', 'páginas')
                                : 'Páginas sin registrar'}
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
