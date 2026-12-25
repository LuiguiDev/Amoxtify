import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import type { ToastMessage } from '../components/Toast'
import { STORY_BRAND } from '../config'
import { useSaveError } from '../hooks/useSaveError'
import { countLabel, formatNumber } from '../lib/format'
import { readGoodreadsLibrary } from '../lib/goodreads'
import { MAX_NAME_LENGTH } from '../lib/profile'
import type { Book, Profile } from '../lib/types'

interface Props {
  onStart: (profile: Profile, books?: Book[]) => () => void
  onImported: (toast: ToastMessage) => void
}

export function WelcomeScreen({ onStart, onImported }: Props) {
  const navigate = useNavigate()
  const { error, attempt } = useSaveError()
  const [name, setName] = useState('')
  const [importError, setImportError] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const message = importError ?? error

  const start = (path: string, books?: Book[]) => {
    let undo = () => {}
    setImportError(null)
    const saved = attempt(() => {
      undo = onStart({ name: name.trim(), handle: '', photo: null }, books)
    })
    if (saved) navigate(path, { replace: true })
    return saved ? undo : null
  }

  const importLibrary = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    let csv: string
    try {
      csv = await file.text()
    } catch {
      return setImportError('No se pudo leer el archivo. Inténtalo de nuevo.')
    }
    const { books, toRead } = readGoodreadsLibrary(csv)
    if (!books.length) {
      return setImportError(
        toRead
          ? 'Este archivo solo tiene libros por leer, y la app aún no tiene esa lista.'
          : 'Este archivo no parece una exportación de Goodreads. Suele llamarse «goodreads_library_export.csv».',
      )
    }
    const undo = start(books.some((book) => book.shelf === 'currently-reading') ? '/lecturas' : '/lecturas/leidos', books)
    if (undo) onImported({ message: `Importaste ${countLabel(books.length, 'libro', 'libros')}${toRead ? `. No se incluyen ${formatNumber(toRead)} por leer` : ''}`, undo })
  }

  return (
    <main className="screen welcome">
      <header className="welcome-header">
        <svg className="welcome-logo" width="64" height="64" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 9L9.5 4L16 12L22.5 4L29 9V27L22.5 22L16 30L9.5 22L3 27ZM9.5 4V22M16 12V30M22.5 4V22" />
        </svg>
        <h1 className="display welcome-title gt gt--light">Te damos la bienvenida a {STORY_BRAND}</h1>
        <p className="subtitle">
          Tu registro de lecturas. <em>Amoxtli</em> es “libro” en náhuatl.
        </p>
      </header>

      <form
        className="welcome-form"
        onSubmit={(event: FormEvent) => {
          event.preventDefault()
          start('/agregar')
        }}
      >
        <label className="field welcome-name">
          <span>¿Cómo te llamas?</span>
          <input maxLength={MAX_NAME_LENGTH} autoComplete="name" placeholder="Tu nombre" value={name} onChange={(event) => setName(event.target.value)} />
        </label>

        <section className="welcome-start" aria-labelledby="welcome-start">
          <h2 id="welcome-start" className="welcome-eyebrow">
            Empieza tu biblioteca
          </h2>
          <button type="submit" className="welcome-option welcome-option--main">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M12 4.5v15M4.5 12h15" />
            </svg>
            <span>
              <strong>Añadir mi primer libro</strong>
              <span>Busca o escribe título y autor</span>
            </span>
          </button>
          <button type="button" className="glass welcome-option" onClick={() => fileInput.current?.click()}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 16V4M6.5 9.5L12 4l5.5 5.5M4.5 20.5h15" />
            </svg>
            <span>
              <strong>Importar de Goodreads</strong>
              <span>Sube el archivo CSV de tu biblioteca</span>
            </span>
          </button>
          <input ref={fileInput} type="file" accept=".csv,text/csv,text/comma-separated-values" hidden onChange={importLibrary} />

          {message && (
            <p className="glass welcome-error" role="alert">
              {message}
            </p>
          )}

          <button type="button" className="welcome-skip" onClick={() => start('/lecturas')}>
            Empezar sin libros
          </button>
        </section>
      </form>

      <p className="glass welcome-note">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5zM10.5 17.5h3" />
        </svg>
        Tus datos se guardan solo en este teléfono
      </p>
    </main>
  )
}
