import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { getProject } from '../content/projects'
import { projectSlugFromPath } from '../i18n/routes'
import { useTheme } from '../theme/ThemeProvider'
import type { SceneHandle } from './engine'

function sceneAllowed(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } }
  return typeof WebGL2RenderingContext !== 'undefined' && !connection?.saveData
}

export function Scene() {
  const room = useRef<HTMLCanvasElement>(null)
  const rose = useRef<HTMLCanvasElement>(null)
  const wheel = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  const handle = useRef<SceneHandle | null>(null)
  const { theme } = useTheme()
  const { pathname } = useLocation()
  const slug = projectSlugFromPath(pathname)
  const panelOpen = Boolean(slug && getProject(slug))
  const latest = useRef({ theme, panelOpen })

  useEffect(() => {
    latest.current = { theme, panelOpen }
    handle.current?.setTheme(theme)
    handle.current?.setPaused(panelOpen)
  }, [theme, panelOpen])

  useEffect(() => {
    handle.current?.refresh()
  }, [pathname])

  useEffect(() => {
    const root = document.documentElement
    if (!sceneAllowed()) {
      root.dataset.scene = 'off'
      return
    }
    let cancelled = false
    const timer = setTimeout(async () => {
      try {
        const { createScene } = await import('./engine')
        if (cancelled || !room.current || !rose.current || !wheel.current || !veil.current) return
        const scene = await createScene({ room: room.current, rose: rose.current, wheel: wheel.current, veil: veil.current }, latest.current.theme)
        if (cancelled) {
          scene.destroy()
          return
        }
        handle.current = scene
        scene.setTheme(latest.current.theme)
        requestAnimationFrame(() => scene.setPaused(latest.current.panelOpen))
      } catch {
        if (!cancelled) root.dataset.scene = 'off'
      }
    })
    return () => {
      cancelled = true
      clearTimeout(timer)
      handle.current?.destroy()
      handle.current = null
    }
  }, [])

  return (
    <div aria-hidden="true">
      <canvas ref={room} className="scene-room" />
      <div ref={veil} className="scene-veil" />
      <canvas ref={rose} className="scene-rose" />
      <div ref={wheel} className="scene-wheel">
        <i />
      </div>
    </div>
  )
}
