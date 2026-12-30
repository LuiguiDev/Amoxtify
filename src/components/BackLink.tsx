interface Props {
  label: string
  onClick: () => void
}

export function BackLink({ label, onClick }: Props) {
  return (
    <button type="button" className="back-link" onClick={onClick}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M20 12H4M10 6l-6 6 6 6" />
      </svg>
      {label}
    </button>
  )
}
