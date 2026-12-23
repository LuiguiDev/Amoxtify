import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import './index.css'
import App, { MainLayout, Start } from './App'
import { AddBookDetailsScreen, AddBookScreen } from './screens/AddBookScreen'
import { BookScreen } from './screens/BookScreen'
import { EditProfileScreen } from './screens/EditProfileScreen'
import { FavoritesScreen } from './screens/FavoritesScreen'
import { ReadingScreen } from './screens/ReadingScreen'
import { StatsScreen } from './screens/StatsScreen'

const router = createBrowserRouter([
  {
    Component: App,
    children: [
      { index: true, Component: Start },
      {
        Component: MainLayout,
        children: [
          { path: 'lecturas', element: <ReadingScreen section="leyendo" /> },
          { path: 'lecturas/leidos', element: <ReadingScreen section="leidos" /> },
          {
            path: 'agregar',
            Component: AddBookScreen,
            children: [{ path: 'detalles', Component: AddBookDetailsScreen }],
          },
          { path: 'estadisticas', element: <StatsScreen section="resumen" /> },
          { path: 'estadisticas/evolucion', element: <StatsScreen section="evolucion" /> },
          { path: 'estadisticas/autores', element: <StatsScreen section="autores" /> },
        ],
      },
      {
        path: 'lecturas/:bookId',
        children: [
          { index: true, element: <Navigate replace to="/lecturas" /> },
          { path: 'edicion', element: <BookScreen action="edicion" /> },
          { path: 'editar', element: <BookScreen action="editar" /> },
          { path: 'calificar', element: <BookScreen action="calificar" /> },
          { path: 'compartir', element: <BookScreen action="compartir" /> },
        ],
      },
      { path: 'estadisticas/perfil', Component: EditProfileScreen },
      { path: 'estadisticas/favoritos', Component: FavoritesScreen },
      { path: '*', element: <Navigate replace to="/lecturas" /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
