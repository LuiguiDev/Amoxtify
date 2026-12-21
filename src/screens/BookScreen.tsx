import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { useApp } from '../hooks/useApp'
import { EditEditionScreen } from './EditEditionScreen'
import { EditReadScreen } from './EditReadScreen'
import { FinishShareScreen } from './FinishShareScreen'
import { RatingScreen } from './RatingScreen'

type Action = 'edicion' | 'editar' | 'calificar' | 'compartir'

export function BookScreen({ action }: { action: Action }) {
  const { bookId } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [removing, setRemoving] = useState(false)
  const { reading, read, readColors, authors, updateProgress, updateBook, setCover, removeBook, setToast } = useApp()
  const book = (action === 'edicion' ? reading : read).find((item) => item.id === bookId)
  const fallback = action === 'edicion' ? '/lecturas' : '/lecturas/leidos'
  // Removing the book invalidates the route before the browser finishes going back.
  if (removing) return null
  if (!book) return <Navigate replace to={fallback} />

  const back = () => {
    if (state?.fromList) navigate(-1)
    else navigate(fallback, { replace: true })
  }
  const changeCover = (cover: string | null) => setCover(book.id, cover)

  return (
    <main key={book.id} className={`screen book-screen book-screen--${action}`}>
      <button type="button" className="back-link" onClick={back}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M20 12H4m7-7-7 7 7 7" />
        </svg>
        {action === 'editar' ? 'Leídos' : 'Lecturas'}
      </button>

      {action === 'edicion' && (
        <EditEditionScreen
          book={book}
          authors={authors}
          onBack={back}
          onSave={(patch) => updateBook(book.id, patch)}
          onUpdateProgress={(page) => updateProgress(book.id, page)}
          onChangeCover={changeCover}
        />
      )}
      {action === 'editar' && (
        <EditReadScreen
          book={book}
          colors={readColors.get(book.id)}
          onSave={(patch) => {
            if (Object.keys(patch).length) updateBook(book.id, patch)
            back()
          }}
          onChangeCover={changeCover}
          onRemove={() => {
            setRemoving(true)
            setToast({ message: `Eliminaste «${book.shortTitle}»`, undo: removeBook(book.id) })
            back()
          }}
        />
      )}
      {action === 'calificar' && (
        <RatingScreen
          book={book}
          onDone={(value) => {
            if (value !== null) updateBook(book.id, { rating: value })
            navigate(`/lecturas/${book.id}/compartir`, { replace: true, state })
          }}
        />
      )}
      {action === 'compartir' && <FinishShareScreen book={book} />}
    </main>
  )
}
