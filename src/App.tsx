import { Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { BottomNav } from './components/BottomNav'
import { Toast } from './components/Toast'
import { UpdateToast } from './components/UpdateToast'
import { useApp, useAppState } from './hooks/useApp'
import { WelcomeScreen } from './screens/WelcomeScreen'

export function Start() {
  const { hash } = useLocation()
  return <Navigate replace to={hash === '#estadisticas' ? '/estadisticas' : '/lecturas'} />
}

export default function App() {
  const app = useAppState()

  return (
    <>
      <div className="app-bg" aria-hidden>
        <div className="app-bg-dim" />
        <div className="app-bg-glow" />
        <div className="app-bg-grain" />
      </div>
      {app.isNew ? <WelcomeScreen onStart={app.start} onImported={app.setToast} /> : <Outlet context={app} />}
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
