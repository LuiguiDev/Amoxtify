import { useEffect, useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav'
import { useLibrary } from './hooks/useLibrary'
import { ReadingScreen } from './screens/ReadingScreen'
import { StoryScreen } from './screens/StoryScreen'

const tabFromHash = (): Tab => (window.location.hash === '#mi-ano' ? 'mi-ano' : 'lecturas')

export default function App() {
  const { books, updateProgress, finishBook } = useLibrary()
  const [tab, setTab] = useState(tabFromHash)

  useEffect(() => {
    const onHashChange = () => {
      setTab(tabFromHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return (
    <>
      <div className="app-bg bg" aria-hidden />
      {tab === 'lecturas' ? (
        <ReadingScreen books={books} onUpdateProgress={updateProgress} onFinish={finishBook} />
      ) : (
        <StoryScreen books={books} />
      )}
      <BottomNav current={tab} />
    </>
  )
}
