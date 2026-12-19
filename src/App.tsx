import { useCallback, useEffect, useMemo, useState } from 'react'
import { AddBookModal } from './components/AddBookModal'
import { BottomNav, type Tab } from './components/BottomNav'
import { FinishShareModal } from './components/FinishShareModal'
import { RatingModal } from './components/RatingModal'
import { Toast, type ToastMessage } from './components/Toast'
import { useLibrary } from './hooks/useLibrary'
import { authorNames } from './lib/authors'
import { currentlyReading } from './lib/library'
import { finishedByYear } from './lib/stats'
import type { Book, LibraryBook } from './lib/types'
import { ReadingScreen } from './screens/ReadingScreen'
import { StatsScreen } from './screens/StatsScreen'

const tabFromHash = (): Tab => (window.location.hash === '#estadisticas' ? 'estadisticas' : 'lecturas')

export default function App() {
  const { books, updateProgress, setHistory, updateBook, finishBook, removeBook, startReading, setCover } = useLibrary()
  const reading = useMemo(() => currentlyReading(books), [books])
  const finished = useMemo(() => finishedByYear(books), [books])
  const authors = useMemo(() => authorNames(books), [books])
  const [tab, setTab] = useState(tabFromHash)
  const [adding, setAdding] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [rating, setRating] = useState<{ book: LibraryBook; undo: () => void } | null>(null)
  const [sharing, setSharing] = useState<{ book: LibraryBook; undo: () => void } | null>(null)
  const sharedBook = sharing && books.find((book) => book.id === sharing.book.id)
  const dismissToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    const onHashChange = () => {
      setTab(tabFromHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const finish = (book: LibraryBook) => setRating({ book, undo: finishBook(book.id) })

  const rated = (value: number | null) => {
    if (!rating) return
    if (value !== null) updateBook(rating.book.id, { rating: value })
    setSharing(rating)
    setRating(null)
  }

  const shared = () => {
    if (!sharing) return
    setToast({ message: `Terminaste «${sharing.book.shortTitle}»`, undo: sharing.undo })
    setSharing(null)
  }

  const remove = (book: LibraryBook) => setToast({ message: `Eliminaste «${book.shortTitle}»`, undo: removeBook(book.id) })

  const add = (book: Book, currentPage: number, cover: string | null) => {
    setToast({ message: `Añadiste «${book.shortTitle}»`, undo: startReading(book, currentPage, cover) })
    setAdding(false)
    if (tab !== 'lecturas') window.location.hash = 'lecturas'
  }

  return (
    <>
      <div className="app-bg bg" aria-hidden />
      {tab === 'lecturas' ? (
        <ReadingScreen
          reading={reading}
          finished={finished}
          authors={authors}
          onUpdateProgress={updateProgress}
          onFinish={finish}
          onChangeCover={setCover}
          onChangeHistory={setHistory}
          onEditBook={updateBook}
          onRemove={remove}
          onAdd={() => setAdding(true)}
        />
      ) : (
        <StatsScreen books={books} />
      )}
      <BottomNav current={tab} onAdd={() => setAdding(true)} />
      {rating && <RatingModal key={rating.book.id} book={rating.book} onDone={rated} />}
      {sharedBook && <FinishShareModal key={sharedBook.id} book={sharedBook} onClose={shared} />}
      {adding && <AddBookModal reading={reading} authors={authors} onClose={() => setAdding(false)} onAdd={add} />}
      {toast && <Toast toast={toast} onDismiss={dismissToast} />}
    </>
  )
}
