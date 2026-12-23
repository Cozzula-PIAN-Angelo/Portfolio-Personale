export interface Loop {
  start(): void
  stop(): void
  readonly running: boolean
}

export function createLoop(frame: (dt: number, t: number) => void): Loop {
  let id = 0
  let last = 0
  let elapsed = 0
  let running = false

  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.1)
    last = now
    elapsed += dt
    frame(dt, elapsed)
    if (running) id = requestAnimationFrame(tick)
  }

  return {
    start() {
      if (running) return
      running = true
      last = performance.now()
      id = requestAnimationFrame(tick)
    },
    stop() {
      running = false
      cancelAnimationFrame(id)
    },
    get running() {
      return running
    },
  }
}
