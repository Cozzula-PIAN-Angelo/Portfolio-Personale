import { render } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import { vi } from 'vitest'
import { AppRoutes } from '../App'
import { ThemeProvider } from '../theme/ThemeProvider'

function LocationProbe() {
  return <output data-testid="location">{useLocation().pathname}</output>
}

function HistoryBack() {
  const navigate = useNavigate()
  return (
    <button type="button" data-testid="history-back" onClick={() => navigate(-1)}>
      back
    </button>
  )
}

export function renderApp(path: string) {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['it-IT'])
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
        <LocationProbe />
        <HistoryBack />
      </MemoryRouter>
    </ThemeProvider>,
  )
}
