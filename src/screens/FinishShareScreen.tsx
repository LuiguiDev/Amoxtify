import { useState } from 'react'
import { FinishStory } from '../components/FinishStory'
import { StoryShare } from '../components/StoryShare'
import { normalize } from '../lib/library'
import { saveErrorMessage } from '../lib/storage'
import type { LibraryBook } from '../lib/types'

const OPINION_MAX_LENGTH = 120

interface Props {
  book: LibraryBook
  onChangeOpinion: (opinion: string) => void
}

export function FinishShareScreen({ book, onChangeOpinion }: Props) {
  const [opinion, setOpinion] = useState(book.opinion)
  const [error, setError] = useState<string | null>(null)

  const changeOpinion = (value: string) => {
    try {
      onChangeOpinion(value)
    } catch (saveError) {
      return setError(saveErrorMessage(saveError))
    }
    setOpinion(value)
    setError(null)
  }

  return (
    <div className="share-editor">
      <header className="screen-header">
        <h1 className="display gt gt--light">Comparte tu lectura</h1>
      </header>

      <StoryShare
        fileName={`termine-${normalize(book.shortTitle).replaceAll(' ', '-') || 'libro'}.png`}
        title={`Terminé de leer «${book.shortTitle}»`}
        controls={
          <>
            <label className="field">
              <span className="opinion-label">
                Tu opinión (opcional)
                <span>{opinion.length}/{OPINION_MAX_LENGTH}</span>
              </span>
              <textarea
                rows={4}
                maxLength={OPINION_MAX_LENGTH}
                placeholder="¿Qué te pareció?"
                value={opinion}
                onChange={(event) => changeOpinion(event.target.value)}
              />
            </label>
            {error && (
              <p className="status" role="alert">
                {error}
              </p>
            )}
          </>
        }
      >
        {(ref) => <FinishStory ref={ref} book={book} opinion={opinion} />}
      </StoryShare>
    </div>
  )
}
