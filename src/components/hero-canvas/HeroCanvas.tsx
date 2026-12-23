import { useReducedMotion } from '../../lib/media'
import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../../theme/ThemeProvider'
import { drawDaylight } from './daylight'
import { createLanterns, drawLanterns, stepLanterns, type Lantern } from './lanterns'
import { createLoop } from './loop'

const canAnimate = () => typeof window !== 'undefined' && 'ResizeObserver' in window && 'IntersectionObserver' in window

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()
  const reducedMotion = useReducedMotion()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!canAnimate()) return
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200))
    const cancel = window.cancelIdleCallback ?? window.clearTimeout
    const id = idle(() => setReady(true))
    return () => cancel(id)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ready || !canvas || !ctx) return

    let width = 0
    let height = 0
    let lanterns: Lantern[] = []
    let elapsed = 0

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height)
      if (theme === 'night') drawLanterns(ctx, lanterns, width, height, t)
      else drawDaylight(ctx, width, height, t)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      lanterns = createLanterns(width < 768 ? 9 : 14, width, height, Math.random)
      draw(elapsed)
    }

    const loop = createLoop((dt, t) => {
      elapsed = t
      if (theme === 'night') stepLanterns(lanterns, dt, width, height, Math.random)
      draw(t)
    })

    let visible = true
    const sync = () => {
      if (reducedMotion) return
      if (visible && document.visibilityState === 'visible') loop.start()
      else loop.stop()
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    io.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    resize()
    sync()

    return () => {
      loop.stop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [ready, theme, reducedMotion])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`hero-canvas pointer-events-none absolute inset-x-0 -top-24 bottom-0 h-[calc(100%+6rem)] w-full transition-opacity duration-[1200ms] ${ready ? 'opacity-100' : 'opacity-0'}`}
    />
  )
}
