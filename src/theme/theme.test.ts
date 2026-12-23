import { describe, expect, it } from 'vitest'
import { applyTheme, resolveInitialTheme } from './theme'

describe('resolveInitialTheme', () => {
  it('follows the device when nothing is stored', () => {
    expect(resolveInitialTheme(null, true)).toBe('night')
    expect(resolveInitialTheme(null, false)).toBe('day')
  })

  it('prefers the stored choice', () => {
    expect(resolveInitialTheme('day', true)).toBe('day')
    expect(resolveInitialTheme('night', false)).toBe('night')
  })

  it('ignores garbage in storage', () => {
    expect(resolveInitialTheme('garbage', true)).toBe('night')
  })
})

describe('applyTheme', () => {
  it('sets data-theme on <html> and the browser theme colour', () => {
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.append(meta)
    applyTheme('night')
    expect(document.documentElement.dataset.theme).toBe('night')
    expect(meta.content).toBe('#10152B')
    applyTheme('day')
    expect(meta.content).toBe('#F3E4CF')
    meta.remove()
  })
})
