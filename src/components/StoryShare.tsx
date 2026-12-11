import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { STORY_SIZE } from '../config'
import { downloadFile, renderStoryPng } from '../lib/exportStory'
import { periodRange, type ReadingSummary } from '../lib/stats'
import { Story } from './Story'

type Status = 'idle' | 'working' | 'error'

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

export function StoryShare({ summary }: { summary: ReadingSummary }) {
  const previewRef = useRef<HTMLDivElement>(null)
  const storyRef = useRef<HTMLDivElement>(null)
  const scale = useWidth(previewRef) / STORY_SIZE.width
  const [status, setStatus] = useState<Status>('idle')
  const [shareable] = useState(canShareImages)
  const { period, from, to } = summary

  const exportStory = async () => {
    if (!storyRef.current) return
    setStatus('working')
    try {
      const fileName = period === 'all' ? `mis-libros-${from}-${to}.png` : `mi-ano-en-libros-${period}.png`
      const file = await renderStoryPng(storyRef.current, fileName)
      if (shareable) {
        const title = period === 'all' ? `Mis libros ${periodRange(summary)}` : `Mi año en libros ${period}`
        await navigator.share({ files: [file], title }).catch((error: unknown) => {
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
    <>
      <div ref={previewRef} className="story-preview" style={{ '--scale': scale } as CSSProperties}>
        <Story ref={storyRef} summary={summary} />
      </div>

      <button type="button" className="btn btn--solid" disabled={working} onClick={exportStory}>
        {working ? 'Generando…' : shareable ? 'Compartir historia' : 'Descargar imagen'}
      </button>

      {status === 'error' && (
        <p className="status" role="alert">
          No se pudo generar la imagen. Inténtalo de nuevo.
        </p>
      )}
    </>
  )
}
