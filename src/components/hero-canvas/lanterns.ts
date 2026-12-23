export interface Lantern {
  x: number
  y: number
  r: number
  speed: number
  swayAmp: number
  phase: number
  alpha: number
}

function spawn(width: number, rng: () => number): Pick<Lantern, 'x' | 'r' | 'speed' | 'swayAmp' | 'phase' | 'alpha'> {
  const depth = rng()
  return {
    x: width * (width < 768 ? 0.5 + 0.5 * rng() : 0.6 + 0.4 * rng()),
    r: 5 + depth * 11,
    speed: 8 + depth * 12,
    swayAmp: 4 + rng() * 10,
    phase: rng() * Math.PI * 2,
    alpha: 0.45 + depth * 0.55,
  }
}

export function createLanterns(count: number, width: number, height: number, rng: () => number): Lantern[] {
  return Array.from({ length: count }, () => ({ ...spawn(width, rng), y: rng() * height }))
}

export function stepLanterns(ls: Lantern[], dt: number, width: number, height: number, rng: () => number): void {
  for (const l of ls) {
    l.y -= l.speed * dt
    l.phase += dt * 0.6
    if (l.y < -2 * l.r) {
      Object.assign(l, spawn(width, rng))
      l.y = height + 2 * l.r + rng() * height * 0.2
    }
  }
}

const TEXT_EDGE = 0.56
const TEXT_FADE = 0.1
const NARROW_ALPHA = 0.7
const NARROW_BAND = 0.38
const NAV_BAND = 96

export function drawLanterns(ctx: CanvasRenderingContext2D, ls: Lantern[], width: number, height: number, t: number): void {
  for (const l of ls) {
    const x = l.x + Math.sin(l.phase + t * 0.2) * l.swayAmp
    const narrow = width < 768
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
    const belowNav = clamp01((l.y - NAV_BAND) / 48)
    const cap = narrow
      ? NARROW_ALPHA * belowNav * clamp01((height * NARROW_BAND - l.y) / (height * 0.06))
      : belowNav * clamp01((x - width * TEXT_EDGE) / (width * TEXT_FADE))
    const alpha = Math.min(l.alpha, cap)
    if (alpha <= 0.01) continue
    const w = l.r * 1.5
    const h = l.r * 1.9

    ctx.save()
    ctx.globalAlpha = alpha

    const halo = ctx.createRadialGradient(x, l.y, 0, x, l.y, l.r * 4.5)
    halo.addColorStop(0, 'rgba(240, 166, 64, 0.32)')
    halo.addColorStop(1, 'rgba(240, 166, 64, 0)')
    ctx.fillStyle = halo
    ctx.fillRect(x - l.r * 4.5, l.y - l.r * 4.5, l.r * 9, l.r * 9)

    const body = ctx.createRadialGradient(x, l.y + h * 0.15, 0, x, l.y, h * 0.75)
    body.addColorStop(0, '#FBD995')
    body.addColorStop(0.55, '#F0A640')
    body.addColorStop(1, '#B8541E')
    ctx.fillStyle = body
    ctx.beginPath()
    ctx.roundRect(x - w / 2, l.y - h / 2, w, h, [w * 0.45, w * 0.45, w * 0.25, w * 0.25])
    ctx.fill()

    ctx.fillStyle = 'rgba(42, 20, 6, 0.55)'
    ctx.fillRect(x - w * 0.28, l.y + h / 2 - 1, w * 0.56, 1.5)
    ctx.restore()
  }
}
