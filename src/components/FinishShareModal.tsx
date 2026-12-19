import { useState } from 'react'
import { normalize } from '../lib/library'
import type { LibraryBook } from '../lib/types'
import { FinishStory } from './FinishStory'
import { Modal } from './Modal'
import { StoryShare } from './StoryShare'

const OPINION_MAX_LENGTH = 120

interface Props {
  book: LibraryBook
  onClose: () => void
}

export function FinishShareModal({ book, onClose }: Props) {
  const [opinion, setOpinion] = useState('')

  return (
    <Modal labelledBy="finish-share-title" className="modal--story" onClose={onClose}>
      <div className="modal-header">
        <p className="eyebrow">¡Felicidades!</p>
        <h2 id="finish-share-title" className="modal-title">
          Comparte tu lectura
        </h2>
      </div>

      <StoryShare
        fileName={`termine-${normalize(book.shortTitle).replaceAll(' ', '-') || 'libro'}.png`}
        title={`Terminé de leer «${book.shortTitle}»`}
        controls={
          <label className="field">
            Tu opinión (opcional)
            <textarea
              rows={3}
              maxLength={OPINION_MAX_LENGTH}
              placeholder="¿Qué te pareció?"
              value={opinion}
              onChange={(event) => setOpinion(event.target.value)}
            />
          </label>
        }
      >
        {(ref) => <FinishStory ref={ref} book={book} opinion={opinion} />}
      </StoryShare>
    </Modal>
  )
}
