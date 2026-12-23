import { describe, expect, it } from 'vitest'
import { createLanterns, stepLanterns } from './lanterns'

function seeded(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

describe('createLanterns', () => {
  it('creates the requested number of lanterns inside the canvas', () => {
    const ls = createLanterns(12, 800, 600, seeded(1))
    expect(ls).toHaveLength(12)
    for (const l of ls) {
      expect(l.x).toBeGreaterThanOrEqual(0)
      expect(l.x).toBeLessThanOrEqual(800)
      expect(l.y).toBeGreaterThanOrEqual(0)
      expect(l.y).toBeLessThanOrEqual(600)
      expect(l.r).toBeGreaterThan(0)
      expect(l.speed).toBeGreaterThan(0)
    }
  })

  it('is deterministic for the same seed', () => {
    expect(createLanterns(5, 800, 600, seeded(7))).toEqual(createLanterns(5, 800, 600, seeded(7)))
  })
})

describe('stepLanterns', () => {
  it('moves lanterns upwards', () => {
    const ls = createLanterns(12, 800, 600, seeded(3)).map((l) => ({ ...l, y: 300 }))
    stepLanterns(ls, 1, 800, 600, seeded(4))
    for (const l of ls) expect(l.y).toBeLessThan(300)
  })

  it('recycles a lantern that left the top below the bottom edge', () => {
    const ls = createLanterns(1, 800, 600, seeded(5))
    ls[0].y = -10 * ls[0].r
    stepLanterns(ls, 0.016, 800, 600, seeded(6))
    expect(ls[0].y).toBeGreaterThan(600)
    expect(ls[0].x).toBeGreaterThanOrEqual(0)
    expect(ls[0].x).toBeLessThanOrEqual(800)
  })
})
