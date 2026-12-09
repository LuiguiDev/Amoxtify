export type Tab = 'lecturas' | 'mi-ano'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'lecturas', label: 'Lecturas', icon: 'M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z' },
  { id: 'mi-ano', label: 'Mi año', icon: 'M12 3l2.1 5.9L20 11l-5.9 2.1L12 19l-2.1-5.9L4 11l5.9-2.1z' },
]

export function BottomNav({ current }: { current: Tab }) {
  return (
    <nav className="glass nav" aria-label="Secciones">
      {TABS.map((tab) => (
        <a key={tab.id} href={`#${tab.id}`} className="nav-item" aria-current={tab.id === current ? 'page' : undefined}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
            <path d={tab.icon} />
          </svg>
          {tab.label}
        </a>
      ))}
    </nav>
  )
}
