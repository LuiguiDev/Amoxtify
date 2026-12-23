import { PROFILE } from '../config'
import type { Profile } from '../lib/types'

interface Props {
  profile: Profile
  className: string
}

export function ProfilePhoto({ profile, className }: Props) {
  return (
    <span className={`profile-photo ${className}`}>
      <img
        src={profile.photo ?? PROFILE.photo}
        className={profile.photo ? undefined : 'profile-photo-bundled'}
        alt={`Foto de perfil de ${profile.name}`}
      />
    </span>
  )
}
