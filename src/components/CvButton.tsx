import { Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { materials } from '../content/materials'
import { resolveCvHref } from '../config/site'
import { useLocale } from '../i18n/routes'
import { buttonPrimary } from './ui'

export function CvButton() {
  const { t } = useTranslation()
  const href = resolveCvHref(materials, useLocale())

  if (!href) {
    return (
      <button
        type="button"
        aria-disabled="true"
        data-action="secondary"
        className="inline-flex cursor-not-allowed items-center gap-2 border border-dashed border-ink-muted px-[1.35rem] py-[0.75rem] font-semibold text-ink-muted"
      >
        {t('cv.soon')}
      </button>
    )
  }

  return (
    <a href={href} download data-action="primary" className={buttonPrimary}>
      <Download aria-hidden="true" className="size-4" strokeWidth={2.2} />
      {t('cv.download')}
    </a>
  )
}
