import { useTranslation } from 'react-i18next'
import { materials } from '../content/materials'
import { ExternalLink } from './ui'

export function ContactLinks({ className = '' }: { className?: string }) {
  const { t } = useTranslation()
  const link = 'text-ink underline hover:decoration-2'
  const soon = 'text-ink-muted'

  return (
    <ul className={`flex flex-wrap items-center contact-links gap-x-5 gap-y-2 ${className}`}>
      <li>
        <ExternalLink href={materials.github} className={link} srExtra={t('links.external')}>
          {t('links.github')}
        </ExternalLink>
      </li>
      <li>
        {materials.linkedin ? (
          <ExternalLink href={materials.linkedin} className={link} srExtra={t('links.external')}>
            {t('links.linkedin')}
          </ExternalLink>
        ) : (
          <span className={soon}>{t('links.linkedinSoon')}</span>
        )}
      </li>
      <li>
        {materials.email ? (
          <a href={`mailto:${materials.email}`} className={link}>
            {t('links.email')}
          </a>
        ) : (
          <span className={soon}>{t('links.emailSoon')}</span>
        )}
      </li>
    </ul>
  )
}
