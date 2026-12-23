import { Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../theme/ThemeProvider'

export function ThemeToggle() {
  const { t } = useTranslation()
  const { theme, toggle } = useTheme()
  const night = theme === 'night'
  const Icon = night ? Sun : Moon

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={night}
      aria-label={t('theme.night')}
      title={night ? t('theme.toDay') : t('theme.toNight')}
      className="-mx-2.5 grid size-11 shrink-0 cursor-pointer place-items-center"
    >
      <Icon aria-hidden="true" className="size-[1.35rem]" strokeWidth={1.7} />
    </button>
  )
}
