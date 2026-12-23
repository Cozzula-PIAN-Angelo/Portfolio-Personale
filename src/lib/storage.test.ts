import { afterEach, describe, expect, it, vi } from 'vitest'
import { safeStorage } from './storage'

afterEach(() => vi.restoreAllMocks())

describe('safeStorage', () => {
  it('reads back what it wrote', () => {
    safeStorage.set('locale', 'en')
    expect(safeStorage.get('locale')).toBe('en')
  })

  it('returns null and does not throw when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    expect(() => safeStorage.set('theme', 'night')).not.toThrow()
    expect(safeStorage.get('theme')).toBeNull()
  })
})
