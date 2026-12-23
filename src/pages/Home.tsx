import { AnimatePresence } from 'motion/react'
import { Fragment } from 'react'
import { useLocation, useOutlet } from 'react-router'
import { Contact } from '../components/Contact'
import { Footer } from '../components/Footer'
import { Hero } from '../components/Hero'
import { Journey } from '../components/Journey'
import { Nav } from '../components/Nav'
import { PointerGlow } from '../components/PointerGlow'
import { ProjectIndex } from '../components/ProjectIndex'
import { Skills } from '../components/Skills'
import { getProject } from '../content/projects'
import { projectSlugFromPath } from '../i18n/routes'
import { NotFound } from './NotFound'

export function Home() {
  const slug = projectSlugFromPath(useLocation().pathname)
  const outlet = useOutlet()
  if (slug && !getProject(slug)) return <NotFound />
  const panelOpen = Boolean(slug)

  return (
    <>
      <div inert={panelOpen}>
        <Nav />
        <main id="contenuto" tabIndex={-1} className="outline-none">
          <Hero />
          <ProjectIndex />
          <Skills />
          <Journey />
          <Contact />
        </main>
        <Footer />
      </div>
      <PointerGlow />
      <AnimatePresence>{outlet && <Fragment key={slug}>{outlet}</Fragment>}</AnimatePresence>
    </>
  )
}
