import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { projects } from '../content/projects'
import type { Project } from '../content/types'
import { projectPath, useLocale } from '../i18n/routes'
import { ExternalLink, textLink } from './ui'

const featured = projects.filter((p) => p.featured)
const others = projects.filter((p) => !p.featured)

export function ProjectIndex() {
  const { t } = useTranslation()

  return (
    <section id="progetti" aria-labelledby="progetti-title" className="stage">
      <h2 id="progetti-title">{t('projects.title')}</h2>
      <ul className="index-names">
        {featured.map((p) => (
          <li key={p.slug}>
            <a href={`#${p.slug}`} data-light={p.slug}>
              {p.name}
            </a>
          </li>
        ))}
        {others.map((p, i) => (
          <li key={p.slug}>
            <a href="#altri" data-light={`altri:${i}`}>
              {p.name}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function StackLine({ project }: { project: Project }) {
  const { t } = useTranslation()
  return (
    <>
      <p className="stack">{project.stack.slice(0, 4).join(', ')}</p>
      {project.group && <p className="stack">{t('projects.group')}</p>}
    </>
  )
}

function FeaturedProject({ project }: { project: Project }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const titleId = `${project.slug}-title`

  return (
    <section id={project.slug} aria-labelledby={titleId} className="stage">
      <h2 id={titleId}>{project.name}</h2>
      <p>{project.summary[locale]}</p>
      <StackLine project={project} />
      <div className="actions" data-actions>
        <Link to={projectPath(locale, project.slug)} state={{ fromIndex: true }} data-slug={project.slug} className={textLink}>
          {t('links.details')}
          <span className="sr-only"> {project.name}</span>
        </Link>
        <ExternalLink href={project.repoUrl} className={textLink} srExtra={`${project.name} ${t('links.external')}`}>
          {t('links.code')}
        </ExternalLink>
      </div>
    </section>
  )
}

export function FeaturedProjects() {
  return featured.map((project) => <FeaturedProject key={project.slug} project={project} />)
}

export function OtherProjects() {
  const { t } = useTranslation()
  const locale = useLocale()

  return (
    <section id="altri" aria-labelledby="altri-title" className="stage stage-others">
      <h2 id="altri-title">{t('projects.more')}</h2>
      <ul className="other-rows">
        {others.map((p, i) => (
          <li key={p.slug} data-row={i}>
            <h3>{p.name}</h3>
            <p>
              {p.summary[locale]}
              {p.group && (
                <>
                  {' '}
                  <span>{t('projects.group')}</span>.
                </>
              )}
            </p>
            <div className="actions" data-actions>
              {p.demoUrl && (
                <ExternalLink href={p.demoUrl} className={textLink} srExtra={`${p.name} ${t('links.external')}`}>
                  {t('links.demo')}
                </ExternalLink>
              )}
              <ExternalLink href={p.repoUrl} className={textLink} srExtra={`${p.name} ${t('links.external')}`}>
                {t('links.code')}
              </ExternalLink>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
