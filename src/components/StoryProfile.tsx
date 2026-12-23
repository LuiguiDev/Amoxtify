import { useApp } from '../hooks/useApp'
import { ProfilePhoto } from './ProfilePhoto'

export function StoryProfile() {
  const { profile } = useApp()
  return (
    <div className="story-profile">
      <ProfilePhoto profile={profile} className="story-avatar" />
      <div className="story-identity">
        <p className="story-name">{profile.name}</p>
        {profile.handle && <p className="story-handle">{profile.handle}</p>}
      </div>
    </div>
  )
}
