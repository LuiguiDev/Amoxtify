import type { Ref } from 'react'
import { AuthorAvatar } from './AuthorAvatar'
import { ProgressBar } from './ProgressBar'
import { StoryProfile } from './StoryProfile'

interface Props {
  authors: { name: string; bar: number; value: string; meta: string }[]
  title: string
  subtitle: string
  ref?: Ref<HTMLDivElement>
}

export function AuthorStory({ authors, title, subtitle, ref }: Props) {
  const [first, ...others] = authors

  return (
    <div ref={ref} className="story author-story bg bg--calm">
      <StoryProfile />
      <div className="author-story-heading">
        <p className="eyebrow">Mis autores</p>
        <p className="author-story-title gt gt--light">{title}</p>
        <p className="author-story-subtitle">{subtitle}</p>
      </div>

      <div className="author-story-leader">
        <AuthorAvatar key={first.name} name={first.name} size="L" className="avatar" />
        <div className="author-story-body">
          <p className="eyebrow">N.º 1</p>
          <p className="story-author gt gt--light clamp">{first.name}</p>
          <div className="author-story-score">
            <p className="author-story-value gt gt--gold">{first.value}</p>
            <p>{first.meta}</p>
          </div>
        </div>
      </div>

      {others.map(({ name, bar, value, meta }, index) => (
        <div className="author-story-row" key={name}>
          <span className="author-story-position">{index + 2}</span>
          <AuthorAvatar name={name} size="M" className="avatar" />
          <div className="author-story-body">
            <p className="author-story-name clamp">{name}</p>
            <ProgressBar value={bar} />
            <p className="author-story-meta">{meta}</p>
          </div>
          <p className="author-story-value gt gt--gold">{value}</p>
        </div>
      ))}
    </div>
  )
}
