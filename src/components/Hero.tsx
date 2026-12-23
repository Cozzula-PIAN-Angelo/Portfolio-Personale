import { useTranslation } from 'react-i18next'
import { resolveCvHref } from '../config/site'
import { materials } from '../content/materials'
import { useLocale } from '../i18n/routes'
import { ContactLinks } from './ContactLinks'
import { CvButton } from './CvButton'
import { buttonPrimary, textLink } from './ui'

export function Hero() {
  const { t } = useTranslation()
  const hasCv = Boolean(resolveCvHref(materials, useLocale()))
  const projectsLink = (
    <a href="#progetti" data-action={hasCv ? 'secondary' : 'primary'} className={hasCv ? textLink : buttonPrimary}>
      {t('hero.seeProjects')}
    </a>
  )

  return (
    <section id="top" aria-labelledby="hero-title" className="stage stage-open">
      <div className="rose-still" data-backdrop aria-hidden="true" />
      <h1 id="hero-title">{t('hero.title')}</h1>
      <p>{t('hero.sub')}</p>
      <p className="quip">{t('hero.quip')}</p>
      <div className="actions" data-actions>
        {!hasCv && projectsLink}
        <CvButton />
        {hasCv && projectsLink}
      </div>
      <ContactLinks className="mt-6" />
    </section>
  )
}
