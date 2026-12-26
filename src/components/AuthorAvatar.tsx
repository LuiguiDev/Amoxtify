import { useState } from 'react'
import { useAuthorPhoto } from '../hooks/useAuthorPhoto'
import type { CoverSize } from '../lib/covers'
import { initials } from '../lib/format'

interface Props {
  name: string
  size: CoverSize
  className: string
}

export function AuthorAvatar({ name, size, className }: Props) {
  const photo = useAuthorPhoto(name, size)
  const [image, setImage] = useState<'loading' | 'loaded' | 'error'>('loading')

  return (
    <span className={className} aria-hidden>
      {initials(name)}
      {photo && image !== 'error' && (
        <img
          src={photo}
          alt=""
          crossOrigin="anonymous"
          style={{ opacity: image === 'loaded' ? 1 : 0 }}
          onLoad={() => setImage('loaded')}
          onError={() => setImage('error')}
        />
      )}
    </span>
  )
}
