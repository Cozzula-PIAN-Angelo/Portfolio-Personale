import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import '../i18n'
import { safeStorage } from '../lib/storage'
import { applyTheme } from '../theme/theme'
import { ThemeProvider } from '../theme/ThemeProvider'
import { LanternToggle } from './LanternToggle'

function renderToggle() {
  return render(
    <ThemeProvider>
      <LanternToggle />
    </ThemeProvider>,
  )
}

beforeEach(() => applyTheme('day'))
afterEach(() => vi.restoreAllMocks())

describe('LanternToggle', () => {
  it('lights the night and back, remembering the choice', async () => {
    renderToggle()
    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(button)
    expect(document.documentElement.dataset.theme).toBe('night')
    expect(safeStorage.get('theme')).toBe('night')
    expect(button).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(button)
    expect(document.documentElement.dataset.theme).toBe('day')
    expect(safeStorage.get('theme')).toBe('day')
  })

  it('still switches theme when storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    renderToggle()
    await userEvent.click(screen.getByRole('button'))
    expect(document.documentElement.dataset.theme).toBe('night')
  })

  it('has an accessible name', () => {
    renderToggle()
    expect(screen.getByRole('button')).toHaveAccessibleName()
  })
})
