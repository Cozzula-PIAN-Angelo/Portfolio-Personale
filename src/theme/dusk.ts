interface ViewTransitionLike {
  ready: Promise<void>
  finished: Promise<void>
}

type DocumentWithVT = Document & { startViewTransition?: (cb: () => void) => ViewTransitionLike }

export async function runThemeTransition(apply: () => void, origin: { x: number; y: number }, reducedMotion: boolean): Promise<void> {
  const doc = document as DocumentWithVT
  if (reducedMotion || typeof doc.startViewTransition !== 'function') {
    apply()
    return
  }

  const { x, y } = origin
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const transition = doc.startViewTransition(apply)

  try {
    await transition.ready
    const root = document.documentElement
    if (typeof root.animate === 'function') {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    }
    await transition.finished
  } catch {}
}
