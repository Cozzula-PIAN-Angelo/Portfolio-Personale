import { Fragment, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { withBase } from '../config/site'
import { journey } from '../content/journey'
import { materials } from '../content/materials'
import { skills } from '../content/skills'
import { useLocale } from '../i18n/routes'

const entries = journey.filter((entry) => !entry.placeholder)

export function Journey() {
  const { t } = useTranslation()
  const locale = useLocale()
  const photo = materials.photo && withBase(materials.photo)

  return (
    <section id="percorso" aria-labelledby="competenze-title" className="stage stage-journey">
      {photo && (
        <div className="portrait" data-backdrop style={{ '--portrait': `url("${photo}")` } as CSSProperties}>
          <img src={photo} alt="Angelo Cozzula" width={720} height={889} loading="lazy" />
        </div>
      )}
      <div>
        <h2 id="competenze-title">{t('skills.title')}</h2>
        <dl>
          {skills.map((group) => (
            <Fragment key={group.id}>
              <dt>{t(`skills.${group.id}`)}</dt>
              <dd>{group.items.join(', ')}</dd>
            </Fragment>
          ))}
        </dl>
      </div>
      <div>
        <h2>{t('journey.title')}</h2>
        <dl>
          {entries.map((entry) => (
            <Fragment key={entry.id}>
              <dt>{entry.period[locale]}</dt>
              <dd>
                <strong className="font-semibold text-ink">{entry.title[locale]}.</strong> {entry.body[locale]}
              </dd>
            </Fragment>
          ))}
        </dl>
      </div>
    </section>
  )
}
