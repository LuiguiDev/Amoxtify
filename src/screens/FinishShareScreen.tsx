import { useState } from 'react'
import { FinishStory } from '../components/FinishStory'
import { StarRating } from '../components/StarRating'
import { StoryShare } from '../components/StoryShare'
import { useSaveError } from '../hooks/useSaveError'
import { normalize } from '../lib/library'
import type { BookOverride, LibraryBook } from '../lib/types'

const OPINION_MAX_LENGTH = 120

const TABS = [
  { id: 'calificacion', label: 'Calificación' },
  { id: 'opinion', label: 'Opinión' },
] as const

type Tab = (typeof TABS)[number]['id']

interface Props {
  book: LibraryBook
  onChange: (patch: BookOverride) => void
}

export function FinishShareScreen({ book, onChange }: Props) {
  const [tab, setTab] = useState<Tab>('calificacion')
  const { error, attempt } = useSaveError()
  const save = (patch: BookOverride) => attempt(() => onChange(patch))

  return (
    <div className="share-editor">
      <header className="screen-header">
        <h1 className="display gt gt--light">Comparte tu lectura</h1>
      </header>

      <StoryShare
        fileName={`termine-${normalize(book.shortTitle).replaceAll(' ', '-') || 'libro'}.png`}
        title={`Terminé de leer «${book.shortTitle}»`}
        controls={
          <div className="share-controls">
            <div className="tabs" role="tablist" aria-label="Tu lectura">
              {TABS.map((option) => (
                <button
                  key={option.id}
                  id={`share-tab-${option.id}`}
                  type="button"
                  role="tab"
                  className="tab"
                  aria-selected={option.id === tab}
                  aria-controls="share-panel"
                  onClick={() => setTab(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div id="share-panel" className="share-panel" role="tabpanel" aria-labelledby={`share-tab-${tab}`}>
              {tab === 'calificacion' ? (
                <div className="field share-rating">
                  <span id="share-rating">¿Qué te pareció?</span>
                  <StarRating labelledBy="share-rating" value={book.rating ?? 0} onChange={(rating) => save({ rating })} />
                </div>
              ) : (
                <label className="field">
                  <span className="opinion-label">
                    Tu opinión (opcional)
                    <span>
                      {book.opinion.length}/{OPINION_MAX_LENGTH}
                    </span>
                  </span>
                  <textarea
                    rows={3}
                    autoFocus
                    maxLength={OPINION_MAX_LENGTH}
                    placeholder="¿Qué te pareció?"
                    value={book.opinion}
                    onChange={(event) => save({ opinion: event.target.value })}
                  />
                </label>
              )}
            </div>

            {error ? (
              <p className="status" role="alert">
                {error}
              </p>
            ) : (
              <p className="share-hint">Se guarda automáticamente en «Leídos».</p>
            )}
          </div>
        }
      >
        {(ref) => <FinishStory ref={ref} book={book} />}
      </StoryShare>
    </div>
  )
}
