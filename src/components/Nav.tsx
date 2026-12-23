import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { homePath, useLocale } from '../i18n/routes'
import { LanguageSwitch } from './LanguageSwitch'
import { LanternToggle } from './LanternToggle'
import { container } from './ui'

const SECTIONS = [
  { id: 'progetti', key: 'nav.projects' },
  { id: 'percorso', key: 'nav.journey' },
  { id: 'contatti', key: 'nav.contact' },
] as const

export function Nav({ sections = true }: { sections?: boolean }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const sectionLink = 'text-ink no-underline hover:underline hover:decoration-accent'

  return (
    <header className="relative z-20">
      <a
        href="#contenuto"
        className="absolute left-4 top-3 -translate-y-20 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg no-underline focus:translate-y-0"
      >
        {t('nav.skip')}
      </a>
      <div className={`${container} flex items-center gap-5 py-5 md:gap-7`}>
        <Link to={homePath(locale)} aria-label={t('nav.home')} className="mr-auto font-display text-lg text-ink no-underline">
          Angelo Cozzula
        </Link>
        {sections && (
          <nav aria-label={t('nav.sections')} className="hidden md:block">
            <ul className="flex items-center gap-7 text-sm font-medium">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className={sectionLink}>
                    {t(s.key)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <LanguageSwitch />
        <LanternToggle />
        {sections && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls="menu-sezioni"
            aria-label={t('nav.menu')}
            onClick={() => setOpen((v) => !v)}
            className="grid size-11 cursor-pointer place-items-center rounded-full border-[1.5px] border-rule text-ink md:hidden"
          >
            {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        )}
      </div>
      {sections && open && (
        <ul
          id="menu-sezioni"
          aria-label={t('nav.menu')}
          className={`${container} flex flex-col gap-1 border-b border-rule pb-5 font-display text-2xl md:hidden`}
        >
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} onClick={() => setOpen(false)} className={`${sectionLink} block py-2`}>
                {t(s.key)}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  )
}
