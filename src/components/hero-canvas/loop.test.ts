import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createLoop } from './loop'

let callbacks: FrameRequestCallback[] = []
let now = 0

function tick(ms: number) {
  now += ms
  const run = callbacks
  callbacks = []
  for (const cb of run) cb(now)
}

beforeEach(() => {
  callbacks = []
  now = 1000
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    callbacks.push(cb)
    return callbacks.length
  })
  vi.stubGlobal('cancelAnimationFrame', () => {
    callbacks = []
  })
  vi.spyOn(performance, 'now').mockImplementation(() => now)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('createLoop', () => {
  it('calls the frame with dt in seconds, capped at 0.1', () => {
    const frame = vi.fn()
    const loop = createLoop(frame)
    loop.start()
    tick(16)
    expect(frame).toHaveBeenLastCalledWith(expect.closeTo(0.016, 3), expect.any(Number))
    tick(2000)
    expect(frame).toHaveBeenLastCalledWith(0.1, expect.any(Number))
    expect(loop.running).toBe(true)
  })

  it('stops calling the frame after stop()', () => {
    const frame = vi.fn()
    const loop = createLoop(frame)
    loop.start()
    tick(16)
    loop.stop()
    tick(16)
    tick(16)
    expect(frame).toHaveBeenCalledTimes(1)
    expect(loop.running).toBe(false)
  })

  it('does not run twice when started twice', () => {
    const frame = vi.fn()
    const loop = createLoop(frame)
    loop.start()
    loop.start()
    tick(16)
    expect(frame).toHaveBeenCalledTimes(1)
  })
})
