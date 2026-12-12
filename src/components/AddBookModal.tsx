import { useEffect, useRef, useState, type FormEvent } from 'react'
import { findAuthor } from '../lib/authors'
import { countLabel, formatNumber } from '../lib/format'
import { shortTitle } from '../lib/goodreads'
import { clampPage, createBook, isSameBook, newBookId } from '../lib/library'
import { MIN_QUERY_LENGTH, searchBooks } from '../lib/openLibrary'
import type { Book, BookCandidate, BookDraft, LibraryBook } from '../lib/types'
import { BookCover } from './BookCover'
import { CoverPicker } from './CoverPicker'
import { Modal } from './Modal'

const SEARCH_DELAY_MS = 350

interface Props {
  reading: LibraryBook[]
  authors: string[]
  onClose: () => void
  onAdd: (book: Book, currentPage: number, cover: string | null) => void
}

interface Search {
  query: string
  results: BookCandidate[] | null
}

interface Form extends Omit<BookDraft, 'pages'> {
  pages: string
  currentPage: string
  cover: string | null
}

function toForm({ title, author, isbn, isbn13, coverId, pages }: Omit<BookDraft, 'id'>): Form {
  return { id: newBookId(), title, author, isbn, isbn13, coverId, pages: pages ? String(pages) : '', currentPage: '', cover: null }
}

function positiveInt(value: string): number | null {
  const n = Number.parseInt(value, 10)
  return n > 0 ? n : null
}

function searchStatus(query: string, search: Search | null): string | null {
  if (query.length < MIN_QUERY_LENGTH) return null
  if (search?.query !== query) return 'Buscando…'
  if (!search.results) return 'No se pudo conectar con Open Library. Revisa tu conexión.'
  return search.results.length ? countLabel(search.results.length, 'resultado', 'resultados') : `Sin resultados para «${query}».`
}

export function AddBookModal({ reading, authors, onClose, onAdd }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState<Search | null>(null)
  const [form, setForm] = useState<Form | null>(null)
  const [error, setError] = useState<string | null>(null)
  const trimmed = query.trim()
  const searchable = trimmed.length >= MIN_QUERY_LENGTH
  const pending = searchable && search?.query !== trimmed
  const results = searchable ? search?.results : null
  const status = searchStatus(trimmed, search)
  const searching = form === null
  const groupedWith = form && findAuthor(form.author, authors)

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

  const update = (changes: Partial<Form>) => setForm((current) => current && { ...current, ...changes })

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!form?.title.trim()) return
    const pages = positiveInt(form.pages)
    const author = findAuthor(form.author, authors) ?? form.author
    try {
      onAdd(createBook({ ...form, author, pages }), clampPage(positiveInt(form.currentPage) ?? 0, pages), form.cover)
    } catch {
      setError('No queda espacio para guardar la portada. Quítala o prueba con otra imagen.')
    }
  }

  const back = () => {
    setForm(null)
    setError(null)
  }

  return (
    <Modal labelledBy="add-book-title" className="modal--top" onClose={onClose}>
      <header className="modal-header">
        <p className="eyebrow">Añadir lectura</p>
        <h2 id="add-book-title" className="modal-title">
          {form ? 'Detalles del libro' : '¿Qué estás leyendo?'}
        </h2>
        {!form && <p className="modal-meta">Busca por título, autor o ISBN en Open Library.</p>}
      </header>

      {form ? (
        <form className="add-form" onSubmit={submit}>
          <div className="add-form-book">
            <CoverPicker
              book={{ ...form, shortTitle: shortTitle(form.title) }}
              size="card"
              onChange={(cover) => update({ cover })}
              onError={setError}
            />
            <div className="add-form-fields">
              <label className="field">
                <span>Título</span>
                <input required value={form.title} onChange={(event) => update({ title: event.target.value })} />
              </label>
              <label className="field">
                <span>Autor</span>
                <input
                  value={form.author}
                  list="library-authors"
                  placeholder="Autor desconocido"
                  autoComplete="off"
                  onChange={(event) => update({ author: event.target.value })}
                />
                <datalist id="library-authors">
                  {authors.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
                {groupedWith && groupedWith !== form.author.trim() && <span className="field-hint">Se agrupará con {groupedWith}</span>}
              </label>
            </div>
          </div>
          <div className="field-row">
            <label className="field">
              <span>Páginas</span>
              <input type="number" inputMode="numeric" min={1} value={form.pages} onChange={(event) => update({ pages: event.target.value })} />
            </label>
            <label className="field">
              <span>Página actual</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={positiveInt(form.pages) ?? undefined}
                placeholder="0"
                className="field-input--value"
                value={form.currentPage}
                onChange={(event) => update({ currentPage: event.target.value })}
              />
            </label>
          </div>
          {error && (
            <p className="status" role="alert">
              {error}
            </p>
          )}
          <div className="btn-row">
            <button type="button" className="btn btn--ghost" onClick={back}>
              Atrás
            </button>
            <button type="submit" className="btn btn--solid" disabled={!form.title.trim()}>
              Añadir
            </button>
          </div>
        </form>
      ) : (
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
                const alreadyReading = reading.some((book) => isSameBook(book, candidate))
                return (
                  <li key={candidate.key}>
                    <button type="button" className="result" disabled={alreadyReading} onClick={() => setForm(toForm(candidate))}>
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

          <button
            type="button"
            className="link-btn"
            onClick={() => setForm(toForm({ title: searchable ? trimmed : '', author: '', isbn: null, isbn13: null, coverId: null, pages: null }))}
          >
            ¿No lo encuentras? Añádelo a mano
          </button>
        </>
      )}
    </Modal>
  )
}
