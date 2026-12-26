import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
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
  const navigate = useNavigate()
  const { shelf, read, readColors, authors, saveEdition, removeBook, setToast } = useApp()
  const book = (action === 'edicion' ? shelf : read).find((item) => item.id === bookId)
  const fallback = action === 'edicion' ? '/lecturas' : '/lecturas/leidos'
  const back = useBack(fallback)
  // Removing the book invalidates the route before the browser finishes going back.
  if (removing) return null
  if (!book) return <Navigate replace to={fallback} />
  if (action === 'edicion' && book.shelf === 'read') return <Navigate replace to={`/lecturas/${book.id}/editar`} />

  const remove = () => {
    const undo = removeBook(book.id)
    setRemoving(true)
    setToast({ message: `Eliminaste «${book.shortTitle}»`, undo })
    // Going back from "Editar reseña" would land on the share screen of the removed book.
    if (action === 'editar' && state?.fromShare) navigate(fallback, { replace: true })
    else back()
  }

  return (
    <main key={book.id} className={`screen book-screen book-screen--${action}`}>
      <BackLink label={action === 'edicion' ? 'Lecturas' : (state?.backLabel ?? 'Leídos')} onClick={back} />

      {action === 'edicion' && (
        <EditEditionScreen
          book={book}
          authors={authors}
          onBack={back}
          onSave={(changes) => saveEdition(book.id, changes)}
          onRemove={remove}
        />
      )}
      {action === 'editar' && (
        <EditReadScreen
          book={book}
          authors={authors}
          colors={readColors.get(book.id)}
          title={state?.thenShare ? 'Tu reseña' : undefined}
          submitLabel={state?.thenShare ? 'Guardar y compartir' : undefined}
          onSave={(changes) => {
            saveEdition(book.id, changes)
            if (state?.thenShare) navigate(`/lecturas/${book.id}/compartir`, { replace: true, state: { fromList: state.fromList, backLabel: state.backLabel } })
            else back()
          }}
          onRemove={remove}
        />
      )}
      {action === 'compartir' && <FinishShareScreen book={book} />}
    </main>
  )
}
