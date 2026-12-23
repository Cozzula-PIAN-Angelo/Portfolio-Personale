import { useTranslation } from 'react-i18next'
import { container } from './ui'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className={container}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 border-t border-rule py-10 text-sm text-ink-muted">
        <p className="max-w-[60ch] italic text-quip">{t('footer.quip')}</p>
        <p>
          © {YEAR} {t('footer.rights')}
        </p>
      </div>
    </footer>
  )
}
