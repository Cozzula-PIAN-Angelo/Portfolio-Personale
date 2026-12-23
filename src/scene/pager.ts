import { LAST, nearestPoint, nextPoint, pagePoints, STOPS, WheelGesture, type PagePoint } from './stops'

interface PagerOptions {
  still: boolean
  wheelHeight: () => number
  blocked: () => boolean
  goToStop: (stop: number) => void
  signal: AbortSignal
}

export interface Pager {
  heading: () => number | null
  moveToStop: (stop: number) => void
}

const DURATION = 900
const section = (stop: number) => document.getElementById(STOPS[stop])

function currentPoints(wheelHeight: number): PagePoint[] {
  const sections = STOPS.map((_, stop) => {
    const el = section(stop)
    if (!el) return { top: 0, content: 0, visible: 1 }
    const bottoms = [...el.children].filter((child) => !child.matches('[data-backdrop]')).map((child) => child.getBoundingClientRect().bottom)
    return {
      top: el.offsetTop,
      content: Math.max(...bottoms) - el.getBoundingClientRect().top,
      visible: innerHeight - (stop > 0 && stop < LAST ? wheelHeight : 0) - 16,
    }
  })
  return pagePoints(sections, document.documentElement.scrollHeight - innerHeight)
}

export function createPager({ still, wheelHeight, blocked, goToStop, signal }: PagerOptions): Pager {
  const touch = matchMedia('(hover: none) and (pointer: coarse)').matches
  const gesture = new WheelGesture()
  let run = 0
  let moving = false
  let heading: number | null = null
  let arrivedAt = -Infinity
  let pressed = false
  let settleTimer = 0

  const points = () => currentPoints(wheelHeight())

  function moveTo([y, stop]: PagePoint) {
    const from = scrollY
    const id = ++run
    if (still || Math.abs(y - from) < 1) {
      scrollTo({ top: y, behavior: 'instant' })
      moving = false
      heading = null
      return
    }
    moving = true
    heading = stop
    const start = performance.now()
    const step = (now: number) => {
      if (id !== run || signal.aborted) return
      const t = Math.min(1, Math.max(0, (now - start) / DURATION))
      scrollTo({ top: from + (y - from) * (1 - (1 - t) ** 3 * (1 + 3 * t)), behavior: 'instant' })
      if (t < 1) {
        requestAnimationFrame(step)
        return
      }
      moving = false
      heading = null
      arrivedAt = performance.now()
    }
    requestAnimationFrame(step)
  }

  function turn(direction: number) {
    const target = nextPoint(points(), scrollY, direction)
    if (target) moveTo(target)
  }

  function settle() {
    clearTimeout(settleTimer)
    settleTimer = window.setTimeout(() => {
      if (moving || pressed || blocked() || signal.aborted) return
      const active = document.activeElement
      const focused = active?.matches(':focus-visible') ? active.closest('section')?.id : undefined
      const all = points()
      const own = focused ? all.filter((p) => STOPS[p[1]] === focused) : all
      const target = nearestPoint(own.length ? own : all, scrollY)
      if (Math.abs(target[0] - scrollY) > 2) moveTo(target)
    }, 220)
  }

  function onWheel(e: WheelEvent) {
    if (e.ctrlKey || blocked() || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
    e.preventDefault()
    const direction = gesture.feed(e.deltaY * (e.deltaMode ? 33 : 1), performance.now(), moving, arrivedAt)
    if (direction) turn(direction)
  }

  function onKeyDown(e: KeyboardEvent) {
    if (blocked() || e.ctrlKey || e.altKey || e.metaKey) return
    const target = e.target as HTMLElement
    if (target.closest('input, textarea, select')) return
    const space = e.key === ' ' && !target.closest('button, summary, a')
    const forward = e.key === 'ArrowDown' || e.key === 'PageDown' || (space && !e.shiftKey)
    const back = e.key === 'ArrowUp' || e.key === 'PageUp' || (space && e.shiftKey)
    if (forward || back) {
      e.preventDefault()
      if (!moving) turn(forward ? 1 : -1)
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      goToStop(e.key === 'Home' ? 0 : LAST)
    }
  }

  if (!touch) {
    const release = () => {
      pressed = false
      settle()
    }
    addEventListener('wheel', onWheel, { passive: false, signal })
    addEventListener('keydown', onKeyDown, { signal })
    addEventListener('scroll', () => moving || settle(), { passive: true, signal })
    addEventListener('resize', settle, { signal })
    addEventListener('pointerdown', () => (pressed = true), { signal })
    for (const type of ['pointerup', 'pointercancel', 'blur']) addEventListener(type, release, { signal })
  }

  return {
    heading: () => heading,
    moveToStop(stop) {
      if (touch) section(stop)?.scrollIntoView({ behavior: still ? 'instant' : 'smooth' })
      else {
        const target = points().find((p) => p[1] === stop)
        if (target) moveTo(target)
      }
    },
  }
}
