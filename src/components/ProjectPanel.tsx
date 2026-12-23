import { ArrowUpRight, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useCallback, useEffect, useRef, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate, useParams } from 'react-router'
import { withBase } from '../config/site'
import { getProject } from '../content/projects'
import { homePath, useLocale } from '../i18n/routes'
import { useIsWide, useReducedMotion } from '../lib/media'
import { pillOutline, pillPrimary } from './ui'

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function ProjectPanel() {
  const { t } = useTranslation()
  const { slug = '' } = useParams()
  const project = getProject(slug)
  const locale = useLocale()
  const navigate = useNavigate()
  const { state } = useLocation() as { state: { fromIndex?: boolean } | null }
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const wide = useIsWide()
  const reducedMotion = useReducedMotion()
  const offscreen = wide ? { x: '100%' } : { y: '100%' }
  const ease = [0.16, 1, 0.3, 1] as const

  const close = useCallback(() => {
    if (state?.fromIndex) navigate(-1)
    else navigate(homePath(locale))
  }, [state, navigate, locale])

  useEffect(() => {
    closeRef.current?.focus()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
      document.querySelector<HTMLElement>(`a[data-slug="${slug}"]`)?.focus()
    }
  }, [slug])

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [close])

  if (!project) return null

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== 'Tab') return
    const items = [...(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])]
    if (items.length === 0) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const titleId = `panel-title-${project.slug}`
  const demoIsMain = Boolean(project.demoUrl && !project.demoSleeps)

  return createPortal(
    <div className="fixed inset-0 z-50" onKeyDown={onKeyDown}>
      <motion.div
        data-testid="panel-backdrop"
        aria-hidden="true"
        onClick={close}
        className="panel-backdrop absolute inset-0"
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: reducedMotion ? 0 : 0.25 } }}
        transition={{ duration: 0.35 }}
      />
      <motion.div
        ref={dialogRef}
        initial={reducedMotion ? false : offscreen}
        animate={{ x: 0, y: 0 }}
        exit={reducedMotion ? { opacity: 0, transition: { duration: 0 } } : { ...offscreen, transition: { duration: 0.3, ease: [0.4, 0, 1, 1] } }}
        transition={{ duration: 0.5, ease }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="panel absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col overflow-y-auto overscroll-contain rounded-t-2xl bg-bg text-ink md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[min(560px,92vw)] md:rounded-none md:rounded-l-2xl"
      >
        <div className="flex items-start justify-between gap-6 px-6 pb-2 pt-6 md:px-10 md:pt-10">
          <h2 id={titleId} className="font-display text-[2.5rem] leading-[1.05] tracking-[-0.015em]">
            {project.name}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label={t('panel.close')}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-[1.5px] border-rule text-ink transition-colors hover:bg-ink hover:text-bg"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <div className="px-6 pb-10 md:px-10">
          {project.group && (
            <p className="mb-4 inline-block rounded-full border border-rule px-2.5 py-0.5 text-[0.8125rem] font-medium text-ink-muted">
              {t('projects.group')}
            </p>
          )}
          <p className="text-lg leading-relaxed text-ink-muted">{project.summary[locale]}</p>

          {project.points && (
            <section className="mt-8" aria-labelledby={`${titleId}-points`}>
              <h3 id={`${titleId}-points`} className="font-display text-xl text-warm">
                {t('panel.highlights')}
              </h3>
              <ul data-points className="mt-3 space-y-3">
                {project.points[locale].map((point) => (
                  <li key={point} className="relative pl-5 leading-relaxed">
                    <span aria-hidden="true" className="absolute left-0 top-[0.6em] size-2 rounded-full bg-accent" />
                    {point}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-8" aria-labelledby={`${titleId}-stack`}>
            <h3 id={`${titleId}-stack`} className="font-display text-xl text-warm">
              {t('panel.stack')}
            </h3>
            <p className="mt-3 flex flex-wrap gap-2">
              {project.stack.map((item) => (
                <span key={item} className="rounded-full border border-rule px-2.5 py-0.5 text-[0.8125rem] font-medium">
                  {item}
                </span>
              ))}
            </p>
          </section>

          {project.screenshots.length > 0 && (
            <div className="mt-8 space-y-4">
              {project.screenshots.map((shot) => (
                <img
                  key={shot.src}
                  src={withBase(shot.src)}
                  alt={shot.alt[locale]}
                  width={shot.width}
                  height={shot.height}
                  loading="lazy"
                  className="w-full rounded-xl border border-rule"
                />
              ))}
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center gap-3">
            {project.demoUrl && !project.demoSleeps && (
              <a href={project.demoUrl} target="_blank" rel="noreferrer" data-action="primary" className={pillPrimary}>
                {t('panel.demo')}
                <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only"> {t('links.external')}</span>
              </a>
            )}
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              data-action={demoIsMain ? 'secondary' : 'primary'}
              className={demoIsMain ? pillOutline : pillPrimary}
            >
              {t('panel.code')}
              <span className="sr-only"> {t('links.external')}</span>
            </a>
            {project.demoUrl && project.demoSleeps && (
              <a href={project.demoUrl} target="_blank" rel="noreferrer" data-action="secondary" className={pillOutline}>
                {t('panel.demo')}
                <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only"> {t('links.external')}</span>
              </a>
            )}
            <a href={project.readmeUrl} target="_blank" rel="noreferrer" className="ml-1 text-sm font-semibold text-link underline decoration-rule hover:decoration-current">
              {t('panel.readme')}
              <span className="sr-only"> {t('links.external')}</span>
            </a>
          </div>
          {project.demoSleeps && <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-ink-muted">{t('panel.wake')}</p>}
        </div>
      </motion.div>
    </div>,
    document.body,
  )
}
