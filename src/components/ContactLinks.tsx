import { useTranslation } from 'react-i18next'
import { materials } from '../content/materials'
import { ExternalLink } from './ui'

export function ContactLinks({ className = '' }: { className?: string }) {
  const { t } = useTranslation()
  const link = 'text-ink underline decoration-rule hover:decoration-accent'
  const soon = 'text-ink-muted underline decoration-dashed decoration-ink-muted/60'

  return (
    <ul className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium ${className}`}>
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
