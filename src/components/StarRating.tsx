import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { formatRating } from '../lib/format'

export const STAR_PATH = 'M12 2.8l2.75 5.57 6.15.9-4.45 4.33 1.05 6.12L12 16.83l-5.5 2.9 1.05-6.13L3.1 9.27l6.15-.9z'
const STARS = [1, 2, 3, 4, 5]
const MAX = 5
const STEP = 0.5

const KEYS: Record<string, (value: number) => number> = {
  ArrowRight: (value) => value + STEP,
  ArrowUp: (value) => value + STEP,
  ArrowLeft: (value) => value - STEP,
  ArrowDown: (value) => value - STEP,
  Home: () => STEP,
  End: () => MAX,
}

const clampRating = (value: number) => Math.min(MAX, Math.max(STEP, value))

export function StarIcon({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" aria-hidden>
      <path d={STAR_PATH} />
    </svg>
  )
}

interface Props {
  value: number
  labelledBy?: string
  onChange: (value: number) => void
}

export function StarRating({ value, labelledBy, onChange }: Props) {
  const valueAt = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    return clampRating(Math.ceil((((event.clientX - left) / width) * MAX) / STEP) * STEP)
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    onChange(valueAt(event))
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) onChange(valueAt(event))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = KEYS[event.key]
    if (!next) return
    event.preventDefault()
    onChange(clampRating(next(value)))
  }

  return (
    <div className="rating">
      <div
        className="stars"
        role="slider"
        tabIndex={0}
        aria-label={labelledBy ? undefined : 'Calificación'}
        aria-labelledby={labelledBy}
        aria-valuemin={STEP}
        aria-valuemax={MAX}
        aria-valuenow={value || undefined}
        aria-valuetext={value ? `${formatRating(value)} de ${MAX} estrellas` : 'Sin calificar'}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onKeyDown={onKeyDown}
      >
        {STARS.map((star) => {
          const fill = Math.min(1, Math.max(0, value - star + 1))
          return (
            <span key={star} className="star">
              <StarIcon className="star-empty" />
              {fill > 0 && <StarIcon className="star-full" style={{ clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)` }} />}
            </span>
          )
        })}
      </div>
      <p className="rating-value gt gt--gold" aria-hidden>
        {value ? formatRating(value) : null}
      </p>
    </div>
  )
}
