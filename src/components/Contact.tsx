import { useTranslation } from 'react-i18next'
import { materials } from '../content/materials'
import { ContactLinks } from './ContactLinks'
import { CvButton } from './CvButton'

const YEAR = new Date().getFullYear()

export function Contact() {
  const { t } = useTranslation()

  return (
    <section id="contatti" aria-labelledby="contatti-title" className="stage stage-open">
      <div className="rose-still" data-backdrop aria-hidden="true" />
      <h2 id="contatti-title">{t('contact.title')}</h2>
      <p>{t('contact.body')}</p>
      {materials.email && (
        <a href={`mailto:${materials.email}`} className="mt-6 inline-block font-display text-[clamp(1.4rem,2.4vw,2rem)] text-ink underline">
          {materials.email}
        </a>
      )}
      <div className="actions" data-actions>
        <CvButton />
      </div>
      <ContactLinks className="mt-6" />
      <p className="quip">
        {t('footer.quip')} © {YEAR} {t('footer.rights')}
      </p>
    </section>
  )
}
