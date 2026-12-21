import { NavLink } from 'react-router'

const ICONS = {
  lecturas: 'M4 5a2 2 0 0 1 2-2h5v18H6a2 2 0 0 1-2-2V5zM13 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5V3z',
  agregar: 'M12 4v16M4 12h16',
  estadisticas: 'M5 20v-9M12 20V4M19 20v-6',
}

function NavIcon({ path }: { path: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={path} />
    </svg>
  )
}

function NavItem({ tab, label }: { tab: keyof typeof ICONS; label: string }) {
  return (
    <NavLink to={`/${tab}`} className="nav-item">
      <NavIcon path={ICONS[tab]} />
      {label}
    </NavLink>
  )
}

export function BottomNav() {
  return (
    <nav className="glass nav" aria-label="Secciones">
      <div className="nav-bar">
        <NavItem tab="lecturas" label="Lecturas" />
        <NavItem tab="agregar" label="Agregar" />
        <NavItem tab="estadisticas" label="Estadísticas" />
      </div>
    </nav>
  )
}
