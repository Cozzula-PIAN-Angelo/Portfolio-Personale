import { ArrowRight } from 'lucide-react'
import type { MouseEventHandler } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Project } from '../content/types'
import { projectPath, useLocale } from '../i18n/routes'
import { ExternalLink } from './ui'

const grid =
  'grid gap-x-6 gap-y-1.5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)_minmax(0,1.3fr)_7rem] md:items-baseline'

interface RowProps {
  project: Project
  onMouseEnter?: MouseEventHandler
  onMouseLeave?: MouseEventHandler
}

function GroupBadge() {
  const { t } = useTranslation()
  return (
    <span className="ml-2 inline-block whitespace-nowrap rounded-full border border-rule px-2 py-px align-[0.1em] text-[0.8125rem] font-medium text-ink-muted">
      {t('projects.group')}
    </span>
  )
}

function Stack({ items }: { items: string[] }) {
  return <span className="text-[0.8125rem] font-medium leading-relaxed text-warm">{items.join(' · ')}</span>
}

export function FeaturedRow({ project, onMouseEnter, onMouseLeave }: RowProps) {
  const { t } = useTranslation()
  const locale = useLocale()

  return (
    <li className="border-b border-rule" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      <Link
        to={projectPath(locale, project.slug)}
        state={{ fromIndex: true }}
        data-slug={project.slug}
        className={`${grid} group -mx-3 rounded-lg px-3 py-6 text-ink no-underline transition-colors duration-300 hover:bg-[rgb(var(--c-rule-rgb)/0.06)]`}
      >
        <span className="font-display text-[1.75rem] leading-tight">{project.name}</span>
        <span className="text-ink-muted">
          {project.summary[locale]}
          {project.group && <GroupBadge />}
        </span>
        <Stack items={project.stack.slice(0, 4)} />
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-link md:justify-self-end">
          {t('links.details')}
          <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </Link>
    </li>
  )
}

export function OtherRow({ project, onMouseEnter, onMouseLeave }: RowProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const link = 'text-link underline decoration-rule hover:decoration-current'

  return (
    <li className={`${grid} border-b border-rule py-5`} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      <span className="font-display text-[1.375rem] leading-tight">{project.name}</span>
      <span className="text-ink-muted">
        {project.summary[locale]}
        {project.group && <GroupBadge />}
      </span>
      <Stack items={project.stack.slice(0, 4)} />
      <span className="flex gap-4 text-sm font-semibold md:justify-self-end">
        <ExternalLink href={project.repoUrl} className={link} srExtra={`${project.name} ${t('links.external')}`}>
          {t('links.code')}
        </ExternalLink>
        {project.demoUrl && (
          <ExternalLink href={project.demoUrl} className={link} srExtra={`${project.name} ${t('links.external')}`}>
            {t('links.demo')}
          </ExternalLink>
        )}
      </span>
    </li>
  )
}
