import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { BackLink } from '../components/BackLink'
import { useApp } from '../hooks/useApp'
import { useBack } from '../hooks/useBack'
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
  const { shelf, read, readColors, authors, updateBook, saveEdition, setCover, removeBook, setToast } = useApp()
  const book = (action === 'edicion' ? shelf : read).find((item) => item.id === bookId)
  const editingRead = action === 'edicion' && book?.shelf === 'read'
  const fallback = editingRead ? `/lecturas/${book.id}/editar` : action === 'edicion' ? '/lecturas' : '/lecturas/leidos'
  const back = useBack(fallback)
  // Removing the book invalidates the route before the browser finishes going back.
  if (removing) return null
  if (!book) return <Navigate replace to={fallback} />

  const remove = () => {
    const undo = removeBook(book.id)
    setRemoving(true)
    setToast({ message: `Eliminaste «${book.shortTitle}»`, undo })
    back()
  }

  return (
    <main key={book.id} className={`screen book-screen book-screen--${action}`}>
      <BackLink label={editingRead ? 'Editar lectura' : action === 'editar' ? 'Leídos' : 'Lecturas'} onClick={back} />

      {action === 'edicion' && (
        <EditEditionScreen
          book={book}
          authors={authors}
          onBack={back}
          onSave={(changes) => saveEdition(book.id, changes)}
          onRemove={editingRead ? undefined : remove}
        />
      )}
      {action === 'editar' && (
        <EditReadScreen
          book={book}
          colors={readColors.get(book.id)}
          onSave={(patch) => {
            updateBook(book.id, patch)
            back()
          }}
          onChangeCover={(cover) => setCover(book.id, cover)}
          onRemove={remove}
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
      {action === 'compartir' && <FinishShareScreen book={book} onChangeOpinion={(opinion) => updateBook(book.id, { opinion })} />}
    </main>
  )
}
