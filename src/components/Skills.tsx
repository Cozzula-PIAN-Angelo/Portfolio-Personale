import { useTranslation } from 'react-i18next'
import { skills } from '../content/skills'
import { container, sectionTitle } from './ui'

export function Skills() {
  const { t } = useTranslation()

  return (
    <section aria-labelledby="competenze-title" className={container}>
      <div className="pb-16 pt-4 md:pb-24 md:pt-8">
        <h2 id="competenze-title" className={sectionTitle}>
          {t('skills.title')}
        </h2>
        <div className="mt-10 grid gap-9 md:mt-12 md:grid-cols-3 md:gap-10">
          {skills.map((group) => (
            <div key={group.id}>
              <h3 className="font-display text-2xl text-warm">{t(`skills.${group.id}`)}</h3>
              <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-lg md:mt-5 md:block md:space-y-2.5">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
