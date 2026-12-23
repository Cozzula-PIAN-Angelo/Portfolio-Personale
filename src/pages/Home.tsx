import { AnimatePresence } from 'motion/react'
import { Fragment, useLayoutEffect, useRef } from 'react'
import { useLocation, useOutlet } from 'react-router'
import { Contact } from '../components/Contact'
import { Hero } from '../components/Hero'
import { Journey } from '../components/Journey'
import { Nav } from '../components/Nav'
import { FeaturedProjects, OtherProjects, ProjectIndex } from '../components/Projects'
import { getProject } from '../content/projects'
import { projectSlugFromPath } from '../i18n/routes'
import { NotFound } from './NotFound'

export function Home() {
  const slug = projectSlugFromPath(useLocation().pathname)
  const outlet = useOutlet()
  const sharedSlug = useRef(slug)

  useLayoutEffect(() => {
    const section = sharedSlug.current && document.getElementById(sharedSlug.current)
    if (section) window.scrollTo({ top: section.offsetTop, behavior: 'instant' })
  }, [])

  if (slug && !getProject(slug)) return <NotFound />
  const panelOpen = Boolean(slug)

  return (
    <>
      <div inert={panelOpen}>
        <Nav />
        <main id="contenuto" tabIndex={-1}>
          <Hero />
          <ProjectIndex />
          <FeaturedProjects />
          <OtherProjects />
          <Journey />
          <Contact />
        </main>
      </div>
      <AnimatePresence>{outlet && <Fragment key={slug}>{outlet}</Fragment>}</AnimatePresence>
    </>
  )
}
