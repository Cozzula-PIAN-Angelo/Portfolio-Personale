import { useTranslation } from 'react-i18next'
import { journey } from '../content/journey'
import { useLocale } from '../i18n/routes'
import { container, sectionTitle } from './ui'

export function Journey() {
  const { t } = useTranslation()
  const locale = useLocale()

  return (
    <section id="percorso" aria-labelledby="percorso-title" className={`${container} scroll-mt-4`}>
      <div className="border-t border-rule py-16 md:py-24">
        <h2 id="percorso-title" className={sectionTitle}>
          {t('journey.title')}
        </h2>
        <ol className="mt-12 space-y-12">
          {journey.map((entry) => (
            <li
              key={entry.id}
              className={`grid gap-x-10 gap-y-2 md:grid-cols-[12rem_minmax(0,1fr)] ${
                entry.placeholder ? 'rounded-xl border-[1.5px] border-dashed border-rule p-5 md:p-6' : ''
              }`}
            >
              <p className="pt-1.5 text-[0.9375rem] font-semibold text-warm">{entry.period[locale]}</p>
              <div>
                <h3 className="font-display text-2xl leading-snug">
                  {entry.title[locale]}
                  {entry.placeholder && (
                    <span className="ml-3 inline-block rounded-full bg-accent px-2.5 py-0.5 align-middle font-sans text-[0.8125rem] font-semibold text-on-accent">
                      {t('journey.todo')}
                    </span>
                  )}
                </h3>
                <p className="mt-3 max-w-[65ch] leading-relaxed text-ink-muted">{entry.body[locale]}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
