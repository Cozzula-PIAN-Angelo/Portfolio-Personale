import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { safeStorage } from '../lib/storage'
import { applyTheme, currentTheme, type Theme } from './theme'

interface ThemeContextValue {
  theme: Theme
  setTheme(theme: Theme): void
  toggle(): void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setState] = useState<Theme>(currentTheme)

  const setTheme = useCallback((next: Theme) => {
    applyTheme(next)
    safeStorage.set('theme', next)
    setState(next)
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, toggle: () => setTheme(theme === 'night' ? 'day' : 'night') }),
    [theme, setTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>')
  return ctx
}
