import { describe, expect, it } from 'vitest'
import { applyTheme, resolveInitialTheme } from './theme'

describe('resolveInitialTheme', () => {
  it('starts at night when nothing valid is stored', () => {
    expect(resolveInitialTheme(null)).toBe('night')
    expect(resolveInitialTheme('garbage')).toBe('night')
  })

  it('remembers the stored choice', () => {
    expect(resolveInitialTheme('day')).toBe('day')
    expect(resolveInitialTheme('night')).toBe('night')
  })
})

describe('applyTheme', () => {
  it('sets data-theme on <html> and the browser theme colour', () => {
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.append(meta)
    applyTheme('night')
    expect(document.documentElement.dataset.theme).toBe('night')
    expect(meta.content).toBe('#111112')
    applyTheme('day')
    expect(meta.content).toBe('#DED9CF')
    meta.remove()
  })
})
