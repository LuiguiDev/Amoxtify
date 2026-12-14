export type Tab = 'lecturas' | 'estadisticas'

const ICONS: Record<Tab | 'agregar', string> = {
  lecturas: 'M4 5a2 2 0 0 1 2-2h5v18H6a2 2 0 0 1-2-2V5zM13 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5V3z',
  agregar: 'M12 4v16M4 12h16',
  estadisticas: 'M5 20v-9M12 20V4M19 20v-6',
}

interface Props {
  current: Tab
  onAdd: () => void
}

function NavIcon({ path }: { path: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={path} />
    </svg>
  )
}

function NavLink({ tab, label, current }: { tab: Tab; label: string; current: Tab }) {
  return (
    <a href={`#${tab}`} className="nav-item" aria-current={tab === current ? 'page' : undefined}>
      <NavIcon path={ICONS[tab]} />
      {label}
    </a>
  )
}

export function BottomNav({ current, onAdd }: Props) {
  return (
    <nav className="glass nav" aria-label="Secciones">
      <div className="nav-bar">
        <NavLink tab="lecturas" label="Lecturas" current={current} />
        <button type="button" className="nav-item" onClick={onAdd}>
          <NavIcon path={ICONS.agregar} />
          Agregar
        </button>
        <NavLink tab="estadisticas" label="Estadísticas" current={current} />
      </div>
    </nav>
  )
}
