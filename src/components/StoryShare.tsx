import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref, type RefObject } from 'react'
import { STORY_SIZE } from '../config'
import { downloadFile, renderStoryPng } from '../lib/exportStory'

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

interface Props {
  fileName: string
  title: string
  controls?: ReactNode
  list?: ReactNode
  children: (ref: Ref<HTMLDivElement>) => ReactNode
}

export function StoryShare({ fileName, title, controls, list, children }: Props) {
  const previewRef = useRef<HTMLDivElement>(null)
  const storyRef = useRef<HTMLDivElement>(null)
  const scale = useWidth(previewRef) / STORY_SIZE.width
  const [status, setStatus] = useState<Status>('idle')
  const [shareable] = useState(canShareImages)
  const [preview, setPreview] = useState(false)

  useLayoutEffect(() => {
    if (preview) previewRef.current?.scrollIntoView({ block: 'nearest' })
  }, [preview])

  const exportStory = async () => {
    if (!storyRef.current) return
    setStatus('working')
    try {
      const file = await renderStoryPng(storyRef.current, fileName)
      if (shareable) {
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
  const showList = !!list && !preview
  const button = (
    <button type="button" className="btn btn--solid" disabled={working} onClick={exportStory}>
      {list && (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
          <path d={shareable ? 'M12 15V3m-5 5 5-5 5 5' : 'M12 3v12m-5-5 5 5 5-5'} />
        </svg>
      )}
      {working ? 'Generando…' : shareable ? 'Compartir historia' : 'Descargar imagen'}
    </button>
  )

  return (
    <>
      {list && (
        <div className="story-actions">
          <button type="button" className="btn btn--ghost" onClick={() => setPreview(!preview)}>
            {preview ? 'Ver lista' : 'Ver historia'}
          </button>
          {button}
        </div>
      )}
      {showList && list}
      <div ref={previewRef} className="story-preview" hidden={showList} style={{ '--scale': scale } as CSSProperties}>
        {children(storyRef)}
      </div>

      {controls}
      {!list && button}

      {status === 'error' && (
        <p className="status" role="alert">
          No se pudo generar la imagen. Inténtalo de nuevo.
        </p>
      )}
    </>
  )
}
