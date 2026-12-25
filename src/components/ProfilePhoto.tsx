import { initials } from '../lib/format'
import type { Profile } from '../lib/types'

interface Props {
  profile: Profile
  className: string
}

export function ProfilePhoto({ profile: { name, photo }, className }: Props) {
  return (
    <span className={`profile-photo ${className}`}>
      {photo ? (
        <img src={photo} alt={name ? `Foto de perfil de ${name}` : 'Foto de perfil'} />
      ) : name.trim() ? (
        <span aria-hidden>{initials(name)}</span>
      ) : (
        <svg width="50%" height="50%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="7.5" r="4.5" />
          <path d="M3.5 21.5a8.5 8.5 0 0 1 17 0" />
        </svg>
      )}
    </span>
  )
}
