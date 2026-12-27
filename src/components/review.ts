import { endOf, fromPartialDate, type PartialDate } from '../lib/library'

export interface ReviewValue {
  rating: number
  start: PartialDate
  finish: PartialDate
  opinion: string
}

export function reviewDates({ start, finish }: ReviewValue, today: string) {
  return { dateStarted: fromPartialDate(start), dateRead: fromPartialDate(finish) ?? today.slice(0, 4) }
}

export function reviewError(review: ReviewValue, today: string): string | null {
  const { dateStarted, dateRead } = reviewDates(review, today)
  if (dateRead > today) return 'La fecha de término no puede ser futura.'
  if (dateStarted && dateStarted > endOf(dateRead)) return 'La fecha de inicio no puede ser posterior a la de término.'
  return null
}
