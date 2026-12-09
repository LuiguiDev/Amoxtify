import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { Story } from '../components/Story'
import { STORY_SIZE } from '../config'
import { downloadFile, renderStoryPng } from '../lib/exportStory'
import { countLabel } from '../lib/format'
import { readingYears, yearInBooks } from '../lib/stats'
import type { LibraryBook } from '../lib/types'

type Status = 'idle' | 'working' | 'error'

const CURRENT_YEAR = new Date().getFullYear()

function useWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    setWidth(element.clientWidth)
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return width
}

function canShareImages(): boolean {
  try {
    return navigator.canShare?.({ files: [new File([], 'historia.png', { type: 'image/png' })] }) ?? false
  } catch {
    return false
  }
}

export function StoryScreen({ books }: { books: LibraryBook[] }) {
  const years = useMemo(() => readingYears(books), [books])
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const year = selectedYear !== null && years.includes(selectedYear) ? selectedYear : (years[0] ?? CURRENT_YEAR)
  const stats = useMemo(() => yearInBooks(books, year), [books, year])

  const previewRef = useRef<HTMLDivElement>(null)
  const storyRef = useRef<HTMLDivElement>(null)
  const scale = useWidth(previewRef) / STORY_SIZE.width
  const [status, setStatus] = useState<Status>('idle')
  const [shareable] = useState(canShareImages)

  const exportStory = async (mode: 'share' | 'download') => {
    if (!storyRef.current) return
    setStatus('working')
    try {
      const file = await renderStoryPng(storyRef.current, `mi-ano-en-libros-${year}.png`)
      if (mode === 'share') {
        await navigator.share({ files: [file], title: `Mi año en libros ${year}` }).catch((error: unknown) => {
          if (error instanceof DOMException && error.name === 'NotAllowedError') downloadFile(file)
          else throw error
        })
      } else {
        downloadFile(file)
      }
      setStatus('idle')
    } catch (error) {
      setStatus(error instanceof DOMException && error.name === 'AbortError' ? 'idle' : 'error')
    }
  }

  const working = status === 'working'

  return (
    <main className="screen">
      <header className="screen-header">
        <p className="eyebrow">Historia de Instagram</p>
        <h1 className="display gt gt--light">Mi año en libros</h1>
        <p className="subtitle">
          {countLabel(stats.books.length, 'libro', 'libros')} · {countLabel(stats.pages, 'página', 'páginas')} en {year}
        </p>
      </header>

      {years.length > 1 && (
        <div className="chips" role="group" aria-label="Año">
          {years.map((option) => (
            <button key={option} type="button" className="chip" aria-pressed={option === year} onClick={() => setSelectedYear(option)}>
              {option}
            </button>
          ))}
        </div>
      )}

      <div ref={previewRef} className="story-preview" style={{ '--scale': scale } as CSSProperties}>
        <Story ref={storyRef} stats={stats} />
      </div>

      <div className="btn-row">
        {shareable && (
          <button type="button" className="btn btn--ghost" disabled={working} onClick={() => exportStory('share')}>
            Compartir
          </button>
        )}
        <button type="button" className="btn btn--solid" disabled={working} onClick={() => exportStory('download')}>
          {working ? 'Generando…' : 'Descargar imagen'}
        </button>
      </div>

      {status === 'error' && (
        <p className="status" role="alert">
          No se pudo generar la imagen. Inténtalo de nuevo.
        </p>
      )}
    </main>
  )
}
