import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { homePath, useLocale } from '../i18n/routes'
import { LanguageSwitch } from './LanguageSwitch'
import { ThemeToggle } from './ThemeToggle'

const SECTIONS = [
  { id: 'progetti', key: 'nav.projects' },
  { id: 'percorso', key: 'nav.journey' },
  { id: 'contatti', key: 'nav.contact' },
] as const

const sectionLink = 'text-ink no-underline hover:underline aria-[current=true]:underline'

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

  const name = 'mr-auto text-ink no-underline hover:underline'

  return (
    <header className="site-header text-base font-semibold">
      <a href="#contenuto" className="absolute left-4 top-3 -translate-y-20 bg-ink px-4 py-2 text-bg no-underline focus:translate-y-0">
        {t('nav.skip')}
      </a>
      <div className="flex items-center gap-4 px-[var(--page-x)] py-[0.6rem] md:gap-7 md:py-[1.1rem]">
        {sections ? (
          <a href="#top" aria-label={t('nav.home')} className={name}>
            Angelo Cozzula
          </a>
        ) : (
          <Link to={homePath(locale)} aria-label={t('nav.home')} className={name}>
            Angelo Cozzula
          </Link>
        )}
        {sections && (
          <nav aria-label={t('nav.sections')} className="hidden md:block">
            <ul className="flex items-center gap-7">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} data-nav={s.id} className={sectionLink}>
                    {t(s.key)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <LanguageSwitch />
        <ThemeToggle />
        {sections && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls="menu-sezioni"
            aria-label={t('nav.menu')}
            onClick={() => setOpen((v) => !v)}
            className="-mr-2.5 grid size-11 cursor-pointer place-items-center md:hidden"
          >
            {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        )}
      </div>
      {sections && open && (
        <ul
          id="menu-sezioni"
          aria-label={t('nav.menu')}
          className="absolute inset-x-0 top-full bg-bg px-[var(--page-x)] pb-6 pt-1 font-display text-[1.75rem] font-normal leading-none md:hidden"
        >
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} data-nav={s.id} onClick={() => setOpen(false)} className={`${sectionLink} block py-3.5`}>
                {t(s.key)}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  )
}
