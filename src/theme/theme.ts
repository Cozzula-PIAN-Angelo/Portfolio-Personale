export type Theme = 'day' | 'night'

export const THEME_BG: Record<Theme, string> = { day: '#F3E4CF', night: '#10152B' }

export function resolveInitialTheme(stored: string | null, prefersDark: boolean): Theme {
  if (stored === 'day' || stored === 'night') return stored
  return prefersDark ? 'night' : 'day'
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', THEME_BG[theme])
}

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'night' ? 'night' : 'day'
}
