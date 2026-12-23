import { AnimatePresence, motion, useMotionValue, type MotionValue } from 'motion/react'
import { useEffect } from 'react'
import { withBase } from '../config/site'
import type { Project } from '../content/types'
import { useReducedMotion } from '../lib/media'

const FOLLOW = 0.18

export function HoverPreview({ project, x, y }: { project: Project | null; x: MotionValue<number>; y: MotionValue<number> }) {
  const reducedMotion = useReducedMotion()
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const shot = project?.screenshots[0]

  useEffect(() => {
    if (!shot || reducedMotion) return
    px.jump(x.get())
    py.jump(y.get())
    let id = 0
    const step = () => {
      px.set(px.get() + (x.get() - px.get()) * FOLLOW)
      py.set(py.get() + (y.get() - py.get()) * FOLLOW)
      id = requestAnimationFrame(step)
    }
    id = requestAnimationFrame(step)
    return () => cancelAnimationFrame(id)
  }, [shot, reducedMotion, x, y, px, py])

  return (
    <AnimatePresence>
      {shot && (
        <motion.div
          key={shot.src}
          data-testid="hover-preview"
          aria-hidden="true"
          className="hover-preview pointer-events-none fixed left-0 top-0 z-30 w-80 overflow-hidden rounded-[10px] border border-rule"
          style={{ x: reducedMotion ? x : px, y: reducedMotion ? y : py, translate: '28px -50%' }}
          initial={reducedMotion ? false : { opacity: 0, scale: 0.94, rotate: -2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={reducedMotion ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <img src={withBase(shot.src)} alt="" width={shot.width} height={shot.height} className="block w-full" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
