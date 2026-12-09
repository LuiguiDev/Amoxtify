import { describe, expect, it } from 'vitest'
import { coverColors, coverColorsFor } from './covers'

describe('cover colors', () => {
  it('is stable per book', () => {
    expect(coverColors('41017368')).toEqual(coverColors('41017368'))
    expect(coverColors('41017368').background).toBe('#C9A66B')
  })

  it('never repeats a color next to the previous cover', () => {
    const ids = ['249534350', '40186482', '50980196', '41017368', '6483124', '601188']
    const colors = ids.map((id) => coverColorsFor(ids).get(id)!.background)
    colors.slice(1).forEach((color, i) => expect(color).not.toBe(colors[i]))
  })
})
