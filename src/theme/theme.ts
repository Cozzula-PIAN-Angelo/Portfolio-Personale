export type Theme = 'day' | 'night'

export const THEME_BG: Record<Theme, string> = { day: '#DED9CF', night: '#111112' }

export function resolveInitialTheme(stored: string | null): Theme {
  return stored === 'day' ? 'day' : 'night'
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', THEME_BG[theme])
}

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'day' ? 'day' : 'night'
}
