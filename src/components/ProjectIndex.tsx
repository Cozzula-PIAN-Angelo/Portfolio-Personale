import { useMotionValue } from 'motion/react'
import { useState, type MouseEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { projects } from '../content/projects'
import type { Project } from '../content/types'
import { useCanHover } from '../lib/media'
import { HoverPreview } from './HoverPreview'
import { FeaturedRow, OtherRow } from './ProjectRow'
import { container, sectionTitle } from './ui'

export function ProjectIndex() {
  const { t } = useTranslation()
  const canHover = useCanHover()
  const [hovered, setHovered] = useState<Project | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const featured = projects.filter((p) => p.featured)
  const others = projects.filter((p) => !p.featured)

  const track = (e: PointerEvent) => {
    x.set(e.clientX)
    y.set(e.clientY)
  }
  const hoverProps = (p: Project) =>
    canHover
      ? {
          onMouseEnter: (e: MouseEvent) => {
            x.jump(e.clientX)
            y.jump(e.clientY)
            setHovered(p)
          },
          onMouseLeave: () => setHovered(null),
        }
      : {}

  return (
    <section id="progetti" aria-labelledby="progetti-title" className={`${container} scroll-mt-4 pb-16 pt-14 md:pb-24`} onPointerMove={canHover ? track : undefined}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2 id="progetti-title" className={sectionTitle}>
          {t('projects.title')}
        </h2>
        <p className="text-ink-muted">{t('projects.intro')}</p>
      </div>
      <ul className="mt-8 border-t border-rule">
        {featured.map((p) => (
          <FeaturedRow key={p.slug} project={p} {...hoverProps(p)} />
        ))}
      </ul>
      <h3 className="mt-16 font-display text-2xl">{t('projects.more')}</h3>
      <ul className="mt-5 border-t border-rule">
        {others.map((p) => (
          <OtherRow key={p.slug} project={p} />
        ))}
      </ul>
      {canHover && <HoverPreview project={hovered} x={x} y={y} />}
    </section>
  )
}
