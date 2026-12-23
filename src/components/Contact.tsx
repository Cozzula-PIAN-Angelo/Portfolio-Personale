import { useTranslation } from 'react-i18next'
import { materials } from '../content/materials'
import { ContactLinks } from './ContactLinks'
import { CvButton } from './CvButton'
import { container } from './ui'

export function Contact() {
  const { t } = useTranslation()

  return (
    <section id="contatti" aria-labelledby="contatti-title" className={`${container} scroll-mt-4`}>
      <div className="border-t border-rule py-16 md:py-28">
        <h2 id="contatti-title" className="font-display text-[clamp(3rem,8vw,6rem)] leading-none tracking-[-0.02em]">
          {t('contact.title')}
        </h2>
        <p className="mt-7 max-w-[46ch] text-lg leading-relaxed text-ink-muted md:text-xl">{t('contact.body')}</p>
        {materials.email && (
          <a
            href={`mailto:${materials.email}`}
            className="mt-8 inline-block font-display text-[clamp(1.5rem,3.2vw,2.25rem)] text-ink underline decoration-accent decoration-2 hover:text-link"
          >
            {materials.email}
          </a>
        )}
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <CvButton />
          <ContactLinks />
        </div>
      </div>
    </section>
  )
}
