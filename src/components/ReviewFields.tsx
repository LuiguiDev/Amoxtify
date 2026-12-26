import { useId } from 'react'
import { countLabel } from '../lib/format'
import { OPINION_MAX_LENGTH } from '../lib/library'
import { PartialDateFields } from './PartialDateFields'
import type { ReviewValue } from './review'
import { StarRating } from './StarRating'

interface Props {
  value: ReviewValue
  days: number | null
  onChange: (changes: Partial<ReviewValue>) => void
}

export function ReviewFields({ value, days, onChange }: Props) {
  const ratingId = useId()

  return (
    <>
      <div className="field review-rating">
        <span id={ratingId}>Calificación</span>
        <StarRating value={value.rating} labelledBy={ratingId} onChange={(rating) => onChange({ rating })} />
      </div>

      <div className="review-dates">
        <PartialDateFields legend="Empecé (opcional)" value={value.start} onChange={(start) => onChange({ start })} />
        <PartialDateFields legend="Terminé" required value={value.finish} onChange={(finish) => onChange({ finish })} />
        <p className="review-dates-hint">
          {days ? `${countLabel(days, 'día', 'días')} de lectura.` : 'Solo el año de término es necesario; añade lo demás si lo recuerdas.'}
        </p>
      </div>

      <label className="review-paper">
        <span className="review-paper-label">
          Mi opinión
          <span>
            {value.opinion.length}/{OPINION_MAX_LENGTH}
          </span>
        </span>
        <textarea
          rows={4}
          maxLength={OPINION_MAX_LENGTH}
          placeholder="¿Qué te pareció? (opcional)"
          value={value.opinion}
          onChange={(event) => onChange({ opinion: event.target.value })}
        />
      </label>
    </>
  )
}
