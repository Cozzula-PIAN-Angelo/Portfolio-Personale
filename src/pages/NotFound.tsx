import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Nav } from '../components/Nav'
import { container, pillPrimary } from '../components/ui'
import { homePath, useLocale } from '../i18n/routes'

export function NotFound() {
  const { t } = useTranslation()
  const locale = useLocale()

  return (
    <>
      <Nav sections={false} />
      <main id="contenuto" className={`${container} flex min-h-[70dvh] flex-col justify-center py-24`}>
        <h1 className="font-display text-[clamp(5rem,18vw,12rem)] leading-none tracking-[-0.03em] text-accent">{t('notFound.title')}</h1>
        <p className="mt-6 max-w-[34ch] font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-snug">{t('notFound.body')}</p>
        <Link to={homePath(locale)} className={`${pillPrimary} mt-10 self-start`}>
          {t('notFound.home')}
        </Link>
      </main>
    </>
  )
}
