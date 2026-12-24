import { Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { BottomNav } from './components/BottomNav'
import { Toast } from './components/Toast'
import { UpdateToast } from './components/UpdateToast'
import { useApp, useAppState } from './hooks/useApp'

export function Start() {
  const { hash } = useLocation()
  return <Navigate replace to={hash === '#estadisticas' ? '/estadisticas' : '/lecturas'} />
}

export default function App() {
  const app = useAppState()

  return (
    <>
      <div className="app-bg bg" aria-hidden />
      <Outlet context={app} />
      <ScrollRestoration />
    </>
  )
}

export function MainLayout() {
  const app = useApp()
  return (
    <>
      <Outlet context={app} />
      <BottomNav />
      {app.toast ? (
        <Toast toast={app.toast} onDismiss={app.dismissToast} />
      ) : (
        app.updateReady && <UpdateToast onUpdate={app.applyUpdate} onDismiss={app.dismissUpdate} />
      )}
    </>
  )
}
