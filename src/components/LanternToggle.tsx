import { useReducedMotion } from '../lib/media'
import type { MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { runThemeTransition } from '../theme/dusk'
import { useTheme } from '../theme/ThemeProvider'

export function LanternToggle() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()
  const reducedMotion = useReducedMotion()
  const night = theme === 'night'

  function onClick(e: MouseEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    const next = night ? 'day' : 'night'
    void runThemeTransition(() => flushSync(() => setTheme(next)), origin, reducedMotion)
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={night}
      aria-label={t('theme.night')}
      title={night ? t('theme.toDay') : t('theme.toNight')}
      className="lantern-toggle relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-ink text-bg transition-[background-color,box-shadow] duration-500 night:bg-accent night:text-on-accent"
    >
      <svg width="18" height="20" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 2h6M8 1v1" />
        <path d="M4 4.5h8l1 2.5v5l-1 2.5H4L3 12V7z" />
        <path d="M6 16.5h4" />
        <path d="M8 8.2c.9.8 1.2 1.6.9 2.4-.3.7-1.5.8-1.9 0-.3-.6 0-1.5 1-2.4z" fill="currentColor" stroke="none" className="opacity-0 transition-opacity duration-500 [[data-theme=night]_&]:opacity-100" />
      </svg>
    </button>
  )
}
