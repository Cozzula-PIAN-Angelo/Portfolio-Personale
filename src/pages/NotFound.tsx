import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Nav } from '../components/Nav'
import { buttonPrimary } from '../components/ui'
import { homePath, useLocale } from '../i18n/routes'

export function NotFound() {
  const { t } = useTranslation()
  const locale = useLocale()

  return (
    <>
      <Nav sections={false} />
      <main id="contenuto" tabIndex={-1}>
        <div className="stage stage-open">
          <h1>{t('notFound.title')}</h1>
          <p>{t('notFound.body')}</p>
          <Link to={homePath(locale)} className={`${buttonPrimary} mt-8`}>
            {t('notFound.home')}
          </Link>
        </div>
      </main>
    </>
  )
}
