import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { resolveCvHref, withBase } from '../config/site'
import { materials } from '../content/materials'
import { useLocale } from '../i18n/routes'
import { ContactLinks } from './ContactLinks'
import { HeroCanvas } from './hero-canvas/HeroCanvas'
import { CvButton } from './CvButton'
import { container, pillOutline, pillPrimary } from './ui'

function Portrait() {
  const { t } = useTranslation()
  return (
    <div className="portrait relative order-first aspect-[720/889] w-40 justify-self-start sm:w-48 md:order-none md:w-full md:max-w-[24rem] md:justify-self-end">
      <div aria-hidden="true" className="portrait-glow absolute -inset-x-[12%] bottom-[8%] top-[2%] rounded-full" />
      {materials.photo ? (
        <img src={withBase(materials.photo)} alt="Angelo Cozzula" width={720} height={889} fetchPriority="high" className="portrait-photo relative size-full object-contain" />
      ) : (
        <span aria-hidden="true" className="hero-photo-placeholder relative mx-auto mt-[12%] grid aspect-square w-3/4 place-items-center rounded-full text-[0.9375rem] font-semibold tracking-[0.04em]">
          {t('hero.photoPlaceholder')}
        </span>
      )}
    </div>
  )
}

function Words({ text }: { text: string }) {
  return text.split(' ').map((word, i) => (
    <span key={`${word}-${i}`} className="ignite" style={{ '--i': i } as CSSProperties}>
      {word}{' '}
    </span>
  ))
}

export function Hero() {
  const { t } = useTranslation()
  const hasCv = Boolean(resolveCvHref(materials, useLocale()))
  const projectsLink = (
    <a href="#progetti" data-action={hasCv ? 'secondary' : 'primary'} className={hasCv ? pillOutline : pillPrimary}>
      {t('hero.seeProjects')}
    </a>
  )

  return (
    <section aria-labelledby="hero-title" className="hero relative">
      <HeroCanvas />
      <div className={`${container} relative z-10 grid items-center gap-x-14 gap-y-8 pb-4 pt-8 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:pt-14`}>
        <div>
          <h1 id="hero-title" className="max-w-[14ch] font-display text-[clamp(2.6rem,6vw,5rem)] leading-[1.04] tracking-[-0.02em]">
            <Words text={t('hero.title')} />
          </h1>
          <p className="mt-7 max-w-[46ch] text-lg leading-relaxed text-ink-muted md:text-[1.1875rem]">{t('hero.sub')}</p>
          <p className="mt-2.5 text-[0.9375rem] italic text-quip">{t('hero.quip')}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            {hasCv ? (
              <>
                <CvButton />
                {projectsLink}
              </>
            ) : (
              <>
                {projectsLink}
                <CvButton />
              </>
            )}
            <ContactLinks className="sm:ml-2.5" />
          </div>
        </div>
        <Portrait />
      </div>
    </section>
  )
}
