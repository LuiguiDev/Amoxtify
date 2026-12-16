import { PROFILE } from '../config'

export function StoryProfile() {
  return (
    <div className="story-profile">
      <div className="story-avatar">
        <img src={PROFILE.photo} alt={`Foto de perfil de ${PROFILE.name}`} />
      </div>
      <div className="story-identity">
        <p className="story-name">{PROFILE.name}</p>
        <p className="story-handle">{PROFILE.handle}</p>
      </div>
    </div>
  )
}
