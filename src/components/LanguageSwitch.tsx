import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { LOCALES } from '../content/types'
import { localeFromPath, switchLocalePath } from '../i18n/routes'
import { safeStorage } from '../lib/storage'

export function LanguageSwitch() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const current = localeFromPath(pathname)

  return (
    <nav aria-label={t('language.label')} className="flex items-center gap-1.5 text-sm font-medium">
      {LOCALES.map((locale, i) => (
        <span key={locale} className="flex items-center gap-1.5">
          {i > 0 && <span aria-hidden="true" className="text-ink-muted">/</span>}
          <Link
            to={switchLocalePath(pathname, locale)}
            lang={locale}
            hrefLang={locale}
            title={t(`language.${locale}`)}
            aria-current={locale === current ? 'true' : undefined}
            onClick={() => safeStorage.set('locale', locale)}
            className={
              locale === current
                ? 'underline decoration-accent decoration-2'
                : 'text-ink-muted no-underline hover:text-ink'
            }
          >
            {locale.toUpperCase()}
          </Link>
        </span>
      ))}
    </nav>
  )
}
