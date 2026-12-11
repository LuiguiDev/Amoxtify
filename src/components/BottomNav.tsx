export type Tab = 'lecturas' | 'estadisticas'

const ICONS: Record<Tab, string> = {
  lecturas: 'M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z',
  estadisticas: 'M5 20v-7M12 20V5M19 20v-10',
}

interface Props {
  current: Tab
  onAdd: () => void
}

function NavLink({ tab, label, current }: { tab: Tab; label: string; current: Tab }) {
  return (
    <a href={`#${tab}`} className="nav-item" aria-current={tab === current ? 'page' : undefined}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={ICONS[tab]} />
      </svg>
      {label}
    </a>
  )
}

export function BottomNav({ current, onAdd }: Props) {
  return (
    <nav className="glass nav" aria-label="Secciones">
      <div className="nav-bar">
        <NavLink tab="lecturas" label="Lecturas" current={current} />
        <button type="button" className="nav-add" aria-label="Añadir lectura" onClick={onAdd}>
          <svg width="26" height="26" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M10 3v14M3 10h14" />
          </svg>
        </button>
        <NavLink tab="estadisticas" label="Estadísticas" current={current} />
      </div>
    </nav>
  )
}
