import { useEffect, useRef } from 'react'
import { useCanHover, useReducedMotion } from '../lib/media'
import { useTheme } from '../theme/ThemeProvider'

export function PointerGlow() {
  const { theme } = useTheme()
  const canHover = useCanHover()
  const reducedMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const active = theme === 'night' && canHover && !reducedMotion

  useEffect(() => {
    if (!active) return
    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        ref.current?.style.setProperty('--gx', `${e.clientX}px`)
        ref.current?.style.setProperty('--gy', `${e.clientY}px`)
        ref.current?.style.setProperty('--go', '1')
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
    }
  }, [active])

  if (!active) return null
  return <div ref={ref} data-testid="pointer-glow" aria-hidden="true" className="pointer-glow pointer-events-none fixed inset-0 z-[5]" />
}
