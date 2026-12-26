import { Link } from 'react-router'
import { FinishStory } from '../components/FinishStory'
import { StoryShare } from '../components/StoryShare'
import { normalize } from '../lib/library'
import type { LibraryBook } from '../lib/types'

export function FinishShareScreen({ book }: { book: LibraryBook }) {
  return (
    <div className="share-editor">
      <header className="screen-header">
        <h1 className="display gt gt--light">Comparte tu lectura</h1>
      </header>

      <StoryShare
        fileName={`termine-${normalize(book.shortTitle).replaceAll(' ', '-') || 'libro'}.png`}
        title={`Terminé de leer «${book.shortTitle}»`}
        controls={
          <Link className="btn btn--ghost" to={`/lecturas/${book.id}/editar`} state={{ fromList: true, backLabel: 'Compartir', fromShare: true }}>
            Editar reseña
          </Link>
        }
      >
        {(ref) => <FinishStory ref={ref} book={book} />}
      </StoryShare>
    </div>
  )
}
