import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Outlet, Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { BottomNav } from './components/BottomNav'
import { HistoryEditor } from './components/HistoryEditor'
import { ProfileSection } from './components/ProfileSection'
import { ReadCard } from './components/ReadCard'
import { StoryShare } from './components/StoryShare'
import { TEST_BOOKS } from './lib/testLibrary'
import type { LibraryBook } from './lib/types'
import { AddBookScreen, AddBookDetailsScreen } from './screens/AddBookScreen'
import { EditEditionScreen } from './screens/EditEditionScreen'
import { EditProfileScreen } from './screens/EditProfileScreen'
import { FavoritesScreen } from './screens/FavoritesScreen'

vi.mock('virtual:pwa-register/react', () => ({ useRegisterSW: () => undefined }))

const shelf: LibraryBook[] = TEST_BOOKS.map((book) => ({ ...book, currentPage: 0, history: [], cover: null, opinion: '' }))
const unrated: LibraryBook = { ...shelf[0], shelf: 'read', rating: null, dateRead: '2026-03-10' }
const noop = () => undefined

const app = {
  shelf,
  authors: [],
  favorites: [],
  profile: { name: '', handle: '', photo: null },
  saveFavorites: noop,
  saveProfile: noop,
  getBackupData: noop,
  restoreBackup: noop,
  addBook: noop,
  setToast: noop,
}

const render = (element: ReactElement) => renderToStaticMarkup(<MemoryRouter>{element}</MemoryRouter>)

/** Renders a screen that reads the app state from the outlet context. */
const renderScreen = (path: string, element: ReactElement, child?: ReactElement, state?: unknown) =>
  renderToStaticMarkup(
    <MemoryRouter initialEntries={[{ pathname: path, state }]}>
      <Routes>
        <Route element={<Outlet context={app} />}>
          <Route path={path.split('/').slice(0, 2).join('/')} element={element}>
            {child && <Route path="detalles" element={child} />}
          </Route>
        </Route>
      </Routes>
    </MemoryRouter>,
  )

const buttons = (html: string) => [...html.matchAll(/<button[^>]*class="(btn[^"]*)"[^>]*>(?:<svg.*?<\/svg>)?([^<]*)</g)].map(([, className, label]) => ({ className, label }))
const button = (html: string, label: string) => buttons(html).find((candidate) => candidate.label === label)?.className

describe('consistencia entre pantallas', () => {
  it('«Cancelar» usa el mismo estilo gris en todas las pantallas de edición', () => {
    const screens = [renderScreen('/perfil', <EditProfileScreen />), renderScreen('/favoritos', <FavoritesScreen />)]
    for (const html of screens) expect(button(html, 'Cancelar')).toBe('btn btn--muted')
  })

  it('los datos del libro tienen una sola acción principal: «Añadir» al añadir y «Actualizar» en «Editar edición»', () => {
    const adding = renderScreen('/agregar/detalles', <AddBookScreen />, <AddBookDetailsScreen />, { draft: shelf[0] })
    const editing = render(<EditEditionScreen book={shelf[0]} authors={[]} onBack={noop} onSave={noop} />)
    expect(button(adding, 'Añadir')).toBe('btn btn--solid')
    expect(button(editing, 'Actualizar')).toBe('btn btn--solid')
    for (const html of [adding, editing]) {
      expect(html.match(/btn--solid/g)).toHaveLength(1)
      expect(html).not.toContain('Cancelar')
      expect(html.match(/<h1/g)).toHaveLength(1)
    }
  })

  it('«Más datos» empieza cerrado, salvo si falta el título', () => {
    const more = (state?: unknown) => renderScreen('/agregar/detalles', <AddBookScreen />, <AddBookDetailsScreen />, state).match(/aria-expanded="(\w+)"/)?.[1]
    expect(more({ draft: shelf[0] })).toBe('false')
    expect(more()).toBe('true')
  })

  it('la acción de sumar algo se llama «Añadir», nunca «Agregar»', () => {
    const html = render(<BottomNav />) + render(<HistoryEditor book={{ history: [], pages: 100 }} onChange={() => true} onDone={noop} />)
    expect(html).toContain('Añadir')
    expect(html).not.toContain('Agregar')
  })

  it('volver se llama «Atrás» y los detalles del libro tienen flecha de regreso', () => {
    const history = render(<HistoryEditor book={{ history: [], pages: 100 }} onChange={() => true} onDone={noop} />)
    expect(button(history, 'Atrás')).toBe('btn btn--muted')
    expect(history).not.toContain('Volver')

    const details = renderScreen('/agregar/detalles', <AddBookScreen />, <AddBookDetailsScreen />)
    expect(details).toContain('class="back-link"')
  })

  it('los espacios vacíos de favoritos muestran «+» en Estadísticas y en Favoritos', () => {
    const plus = '<path d="M12 5v14M5 12h14"></path>'
    const stats = renderScreen('/estadisticas', <ProfileSection />)
    const favorites = renderScreen('/favoritos', <FavoritesScreen />)
    expect(stats.split(plus)).toHaveLength(5)
    expect(favorites.split(plus)).toHaveLength(5)
    expect(favorites).not.toMatch(/favorite-empty">\d/)
  })

  it('un libro leído sin calificación dice «Sin calificar» en su tarjeta', () => {
    expect(render(<ReadCard book={unrated} />)).toContain('Sin calificar · ')
    expect(render(<ReadCard book={{ ...unrated, rating: 4 }} />)).not.toContain('Sin calificar')
  })

  it('el botón de compartir va debajo de la historia, también cuando hay lista', () => {
    const story = (list?: ReactElement) =>
      render(
        <StoryShare fileName="historia.png" title="Historia" list={list}>
          {() => <div id="story" />}
        </StoryShare>,
      )
    for (const html of [story(), story(<ol id="list" />)]) {
      expect(html.indexOf('Descargar imagen')).toBeGreaterThan(html.indexOf('id="story"'))
    }
    const withList = story(<ol id="list" />)
    expect(withList.indexOf('Ver historia')).toBeLessThan(withList.indexOf('id="list"'))
  })
})
