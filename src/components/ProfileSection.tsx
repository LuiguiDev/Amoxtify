import { useMemo } from 'react'
import { Link } from 'react-router'
import { useApp } from '../hooks/useApp'
import { coverColorsFor } from '../lib/covers'
import { MAX_FAVORITES } from '../lib/profile'
import { BookCover } from './BookCover'
import { ProfilePhoto } from './ProfilePhoto'

const EDIT_FAVORITES = { to: '/estadisticas/favoritos', state: { fromList: true } }

export function ProfileSection() {
  const { profile, favorites } = useApp()
  const colors = useMemo(() => coverColorsFor(favorites.map((book) => book.id)), [favorites])

  return (
    <>
      <header className="profile">
        <ProfilePhoto profile={profile} className="profile-avatar" />
        <div className="profile-identity">
          <h1 className="profile-name gt gt--light clamp">{profile.name || 'Tu perfil'}</h1>
          {profile.handle && <p className="profile-handle">{profile.handle}</p>}
          <Link className="btn btn--ghost profile-edit" to="/estadisticas/perfil" state={{ fromList: true }}>
            Editar perfil
          </Link>
        </div>
      </header>

      <section className="section" aria-labelledby="favorites-title">
        <div className="section-header">
          <h2 id="favorites-title" className="eyebrow">
            Favoritos
          </h2>
          <Link className="section-action" aria-label="Editar favoritos" {...EDIT_FAVORITES}>
            Editar
          </Link>
        </div>
        <ul className="favorites">
          {favorites.map((book) => (
            <li key={book.id}>
              <BookCover book={book} colors={colors.get(book.id)} size="favorite" photo />
            </li>
          ))}
          {Array.from({ length: MAX_FAVORITES - favorites.length }, (_, index) => (
            <li key={index}>
              <Link className="favorite-empty" aria-label="Añadir favorito" {...EDIT_FAVORITES}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
