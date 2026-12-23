import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../App'
import { safeStorage } from '../lib/storage'
import { ThemeProvider } from '../theme/ThemeProvider'

function LocationProbe() {
  return <output data-testid="location">{useLocation().pathname}</output>
}

function renderAt(path: string) {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
        <LocationProbe />
      </MemoryRouter>
    </ThemeProvider>,
  )
}

afterEach(() => vi.restoreAllMocks())

describe('LocaleLayout', () => {
  it('sets <html lang> from the URL', () => {
    renderAt('/en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('switches to Italian from the language switch and remembers it', async () => {
    renderAt('/en')
    await userEvent.click(screen.getAllByRole('link', { name: 'IT' })[0])
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/)
    expect(document.documentElement.lang).toBe('it')
    expect(safeStorage.get('locale')).toBe('it')
  })

  it('redirects a non-Italian browser from / to /en on first load', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['de-DE', 'en'])
    renderAt('/')
    expect(screen.getByTestId('location')).toHaveTextContent('/en')
  })

  it('keeps an Italian browser on /', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['it-IT'])
    renderAt('/')
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/)
  })
})
