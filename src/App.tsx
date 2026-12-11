import { useCallback, useEffect, useMemo, useState } from 'react'
import { AddBookModal } from './components/AddBookModal'
import { BottomNav, type Tab } from './components/BottomNav'
import { Toast, type ToastMessage } from './components/Toast'
import { useLibrary } from './hooks/useLibrary'
import { currentlyReading } from './lib/library'
import type { Book, LibraryBook } from './lib/types'
import { ReadingScreen } from './screens/ReadingScreen'
import { StatsScreen } from './screens/StatsScreen'

const tabFromHash = (): Tab => (window.location.hash === '#estadisticas' ? 'estadisticas' : 'lecturas')

export default function App() {
  const { books, updateProgress, finishBook, startReading } = useLibrary()
  const reading = useMemo(() => currentlyReading(books), [books])
  const [tab, setTab] = useState(tabFromHash)
  const [adding, setAdding] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    const onHashChange = () => {
      setTab(tabFromHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const finish = (book: LibraryBook) => setToast({ message: `Terminaste «${book.shortTitle}»`, undo: finishBook(book.id) })

  const add = (book: Book, currentPage: number) => {
    setToast({ message: `Añadiste «${book.shortTitle}»`, undo: startReading(book, currentPage) })
    setAdding(false)
    if (tab !== 'lecturas') window.location.hash = 'lecturas'
  }

  return (
    <>
      <div className="app-bg bg" aria-hidden />
      {tab === 'lecturas' ? (
        <ReadingScreen reading={reading} onUpdateProgress={updateProgress} onFinish={finish} onAdd={() => setAdding(true)} />
      ) : (
        <StatsScreen books={books} />
      )}
      <BottomNav current={tab} onAdd={() => setAdding(true)} />
      {adding && <AddBookModal reading={reading} onClose={() => setAdding(false)} onAdd={add} />}
      {toast && <Toast toast={toast} onDismiss={dismissToast} />}
    </>
  )
}
