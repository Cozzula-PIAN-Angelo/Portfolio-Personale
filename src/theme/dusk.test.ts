import { afterEach, describe, expect, it, vi } from 'vitest'
import { runThemeTransition } from './dusk'

function mockViewTransitions() {
  const start = vi.fn((cb: () => void) => {
    cb()
    const done = Promise.resolve()
    return { finished: done, ready: done, updateCallbackDone: done, skipTransition: () => {} }
  })
  Object.defineProperty(document, 'startViewTransition', { value: start, configurable: true })
  return start
}

afterEach(() => {
  Reflect.deleteProperty(document, 'startViewTransition')
})

describe('runThemeTransition', () => {
  it('applies immediately when the browser has no View Transitions', async () => {
    const apply = vi.fn()
    await runThemeTransition(apply, { x: 10, y: 10 }, false)
    expect(apply).toHaveBeenCalledOnce()
  })

  it('skips the transition with reduced motion', async () => {
    const start = mockViewTransitions()
    const apply = vi.fn()
    await runThemeTransition(apply, { x: 10, y: 10 }, true)
    expect(start).not.toHaveBeenCalled()
    expect(apply).toHaveBeenCalledOnce()
  })

  it('runs the change inside a view transition otherwise', async () => {
    const start = mockViewTransitions()
    const apply = vi.fn()
    await runThemeTransition(apply, { x: 10, y: 10 }, false)
    expect(start).toHaveBeenCalledOnce()
    expect(apply).toHaveBeenCalledOnce()
  })
})
