import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'

describe('contrastRatio', () => {
  it('returns 21 for black on white', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1)
  })

  it('matches the WCAG ratio for the day accent on white', () => {
    expect(contrastRatio('#C8441C', '#FFFFFF')).toBeCloseTo(4.88, 1)
  })

  it('is symmetric', () => {
    expect(contrastRatio('#FFFFFF', '#C8441C')).toBe(contrastRatio('#C8441C', '#FFFFFF'))
  })
})
