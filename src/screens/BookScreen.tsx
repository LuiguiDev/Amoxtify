import { useState } from 'react'
import { Navigate, useLocation, useParams } from 'react-router'
import { BackLink } from '../components/BackLink'
import { useApp } from '../hooks/useApp'
import { useBack } from '../hooks/useBack'
import { EditEditionScreen } from './EditEditionScreen'
import { EditReadScreen } from './EditReadScreen'
import { FinishShareScreen } from './FinishShareScreen'

type Action = 'edicion' | 'editar' | 'compartir'

export function BookScreen({ action }: { action: Action }) {
  const { bookId } = useParams()
  const { state } = useLocation()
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
      <BackLink label={editingRead ? 'Editar lectura' : action === 'edicion' ? 'Lecturas' : (state?.backLabel ?? 'Leídos')} onClick={back} />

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
      {action === 'compartir' && <FinishShareScreen book={book} onChange={(patch) => updateBook(book.id, patch)} />}
    </main>
  )
}
