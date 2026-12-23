import { describe, expect, it } from 'vitest'
import { LAST, medallionFor, medallionOfLight, nearestPoint, nextPoint, pagePoints, progressAt, settleStop, stopAtMedallion, STOPS, WheelGesture } from './stops'

const offsets = STOPS.map((_, i) => i * 1000)

describe('position on the page', () => {
  it('goes from the first stop to the last', () => {
    expect(progressAt(0, offsets)).toBe(0)
    expect(progressAt(2500, offsets)).toBe(2.5)
    expect(progressAt(99999, offsets)).toBe(LAST)
  })

  it('always settles on a whole stop, without flickering around the threshold', () => {
    expect(settleStop(2, 2.52)).toBe(2)
    expect(settleStop(2, 2.55)).toBe(3)
    expect(settleStop(3, 2.48)).toBe(3)
    expect(settleStop(3, 2.4)).toBe(2)
    expect(settleStop(-1, 6.1)).toBe(6)
  })
})

describe('medallions', () => {
  it('turns once from the opening to the contacts', () => {
    expect(STOPS.map((_, i) => medallionFor(i, 0))).toEqual([0, 1, 2, 3, 4, 5, 7, 9, 10])
  })

  it('follows the name under the pointer only in the index and in the other projects', () => {
    const nubla = medallionOfLight('altri:0')
    expect(nubla).toBe(6)
    expect(medallionOfLight('nosey')).toBe(3)
    expect(medallionFor(1, nubla)).toBe(nubla)
    expect(medallionFor(3, nubla)).toBe(3)
  })

  it('leads to the section of the medallion that was clicked', () => {
    expect(stopAtMedallion(3, 0, 1)).toBe('nosey')
    expect(stopAtMedallion(3, Math.sin(Math.PI / 5), Math.cos(Math.PI / 5))).toBe('celomanca')
    expect(stopAtMedallion(1, -Math.sin(Math.PI / 5), Math.cos(Math.PI / 5))).toBe('top')
    expect(stopAtMedallion(9, Math.sin(Math.PI / 5), Math.cos(Math.PI / 5))).toBe('top')
  })
})

describe('where the page stops', () => {
  const fits = { top: 0, content: 500, visible: 800 }

  it('stops once per section when everything fits', () => {
    expect(pagePoints([fits, { ...fits, top: 1000 }], 1000)).toEqual([[0, 0], [1000, 1]])
  })

  it('adds stops until the end of a section taller than the screen', () => {
    const points = pagePoints([{ ...fits, content: 2000 }, { ...fits, top: 2200 }], 2200)
    expect(points).toEqual([[0, 0], [640, 0], [1200, 0], [2200, 1]])
  })

  it('moves one stop at a time and finds the nearest', () => {
    const points = pagePoints([fits, { ...fits, top: 1000 }, { ...fits, top: 2000 }], 2000)
    expect(nextPoint(points, 1000, 1)).toEqual([2000, 2])
    expect(nextPoint(points, 1000, -1)).toEqual([0, 0])
    expect(nextPoint(points, 2000, 1)).toBeUndefined()
    expect(nearestPoint(points, 1400)).toEqual([1000, 1])
  })
})

describe('WheelGesture', () => {
  it('moves once per notch of a mouse wheel', () => {
    const wheel = new WheelGesture()
    expect(wheel.feed(100, 1000, false, -Infinity)).toBe(1)
    expect(wheel.feed(100, 1100, true, -Infinity)).toBe(0)
    expect(wheel.feed(100, 2100, false, 1900)).toBe(1)
    expect(wheel.feed(-100, 4000, false, 3000)).toBe(-1)
  })

  it('ignores the fading tail of a trackpad swipe', () => {
    const wheel = new WheelGesture()
    expect(wheel.feed(30, 1000, false, -Infinity)).toBe(1)
    let time = 1000
    let delta = 60
    for (; delta > 20; delta *= 0.9) expect(wheel.feed(delta, (time += 16), true, -Infinity)).toBe(0)
    const arrived = time
    for (; delta > 1; delta *= 0.9) expect(wheel.feed(delta, (time += 16), false, arrived)).toBe(0)
  })
})
