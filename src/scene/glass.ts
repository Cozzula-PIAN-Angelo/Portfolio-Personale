type Rgb = readonly [number, number, number]
type Mix = Record<string, number>
type Box = readonly [x: number, y: number, width: number, height: number]

const SIZE = 1024
const TAU = Math.PI * 2

const PALETTE: Record<string, readonly Rgb[]> = {
  blue: [[8, 34, 190], [14, 60, 214], [6, 22, 140], [40, 112, 232], [20, 80, 200]],
  ruby: [[205, 8, 20], [170, 4, 22], [226, 34, 24]],
  gold: [[255, 168, 30], [255, 196, 84]],
  pale: [[214, 226, 232], [240, 232, 206]],
  green: [[16, 130, 84], [20, 104, 92]],
  amber: [[255, 120, 14], [240, 84, 10]],
  plum: [[120, 14, 96], [92, 16, 120]],
  azure: [[40, 140, 255], [90, 180, 255], [24, 110, 235]],
  yellow: [[255, 206, 40], [255, 226, 110]],
  turquoise: [[10, 190, 190], [30, 214, 200], [8, 150, 170]],
  violet: [[120, 50, 235], [150, 84, 250], [88, 30, 190]],
  pink: [[255, 70, 150], [255, 120, 180], [225, 40, 120]],
  leaf: [[8, 112, 62], [16, 138, 80], [6, 86, 58]],
}

let seed = 7

function random(): number {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}

function pick(mix: Mix): string {
  const names = Object.keys(mix)
  let rest = random() * names.reduce((sum, name) => sum + mix[name], 0)
  for (const name of names) {
    rest -= mix[name]
    if (rest < 0) return name
  }
  return names[names.length - 1]
}

function shade(name: string): string {
  const tones = PALETTE[name]
  const tone = tones[Math.floor(random() * tones.length)]
  const light = 0.72 + random() * 0.4
  return `rgb(${tone.map((v) => Math.floor(Math.min(255, v * light))).join(',')})`
}

export function blank(size = SIZE): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2d canvas unavailable')
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, size, size)
  return [canvas, ctx]
}

function shards(ctx: CanvasRenderingContext2D, path: Path2D, mix: Mix, size: number, [x0, y0, w, h]: Box) {
  const jitter = (u: number, v: number, a: number, b: number) => {
    const s = Math.sin(u * a + v * b + size) * 43758.5
    return (s - Math.floor(s) - 0.5) * 0.75
  }
  ctx.save()
  ctx.clip(path)
  for (let j = -1; j < h / size + 1; j++) {
    for (let i = -1; i < w / size + 1; i++) {
      ctx.fillStyle = shade(pick(mix))
      ctx.beginPath()
      for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const u = i + a
        const v = j + b
        ctx.lineTo(x0 + (u + jitter(u, v, 127.1, 311.7)) * size, y0 + (v + jitter(u, v, 269.5, 183.3)) * size)
      }
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = '#000'
      ctx.lineWidth = 3
      ctx.stroke()
    }
  }
  ctx.restore()
}

function tiles(ctx: CanvasRenderingContext2D, path: Path2D, mix: Mix, size: number, [x0, y0, w, h]: Box, turn = 0) {
  const n = Math.ceil(Math.hypot(w, h) / size / 2) + 1
  ctx.save()
  ctx.clip(path)
  ctx.translate(x0 + w / 2, y0 + h / 2)
  ctx.rotate(turn)
  ctx.strokeStyle = '#000'
  ctx.lineWidth = 5
  for (let j = -n; j < n; j++) {
    for (let i = -n; i < n; i++) {
      ctx.fillStyle = shade(pick(mix))
      ctx.fillRect(i * size, j * size, size, size)
      ctx.strokeRect(i * size, j * size, size, size)
    }
  }
  ctx.restore()
}

function lead(ctx: CanvasRenderingContext2D, path: Path2D) {
  ctx.fillStyle = '#000'
  ctx.fill(path)
}

function rounded(x: number, y: number, w: number, h: number, r: number | number[]): Path2D {
  const path = new Path2D()
  path.roundRect(x, y, w, h, r)
  return path
}

function disc(x: number, y: number, r: number): Path2D {
  const path = new Path2D()
  path.arc(x, y, r, 0, TAU)
  return path
}

function lancet(cx: number, w: number, top: number, bottom: number): Path2D {
  const path = new Path2D()
  path.moveTo(cx - w, bottom)
  path.lineTo(cx - w, top + w * 1.7)
  path.quadraticCurveTo(cx - w, top + w * 0.55, cx, top)
  path.quadraticCurveTo(cx + w, top + w * 0.55, cx + w, top + w * 1.7)
  path.lineTo(cx + w, bottom)
  path.closePath()
  return path
}

function nosey(): HTMLCanvasElement {
  const [canvas, ctx] = blank()
  const w = 112
  const bottom = 964
  seed = 7
  for (const [cx, top] of [[222, 190], [512, 60], [802, 190]]) {
    const box: Box = [cx - w, top, 2 * w, bottom - top]
    shards(ctx, lancet(cx, w, top, bottom), { gold: 2, pale: 1.2, amber: 2 }, 21, box)
    lead(ctx, lancet(cx, w - 25, top + 36, bottom - 25))
    shards(ctx, lancet(cx, w - 31, top + 45, bottom - 31), { ruby: 8, amber: 2, plum: 1.3 }, 32, box)
    for (let y = top + 230; y < bottom - 90; y += 172) {
      lead(ctx, disc(cx, y, 64))
      shards(ctx, disc(cx, y, 58), { gold: 3, amber: 3, pale: 0.8, blue: 1 }, 23, [cx - 60, y - 60, 120, 120])
    }
    ctx.fillStyle = '#000'
    for (let y = top + 145; y < bottom; y += 172) ctx.fillRect(cx - w, y, 2 * w, 8)
  }
  return canvas
}

function lanterne(): HTMLCanvasElement {
  const [canvas, ctx] = blank()
  const openings: [x: number, y: number, r: number][] = []
  seed = 41
  for (let tries = 0; tries < 4000 && openings.length < 21; tries++) {
    const n = openings.length
    const r = n < 4 ? 74 + random() * 22 : n < 11 ? 44 + random() * 18 : 20 + random() * 16
    const x = r + 20 + random() * (984 - 2 * r)
    const y = r * 1.3 + 20 + random() * (984 - 2.6 * r)
    if (openings.every((o) => Math.hypot(x - o[0], (y - o[1]) * 0.8) > r + o[2] + 20)) openings.push([x, y, r])
  }
  for (const [x, y, r] of openings) {
    const path = rounded(x - r * 0.82, y - r * 1.2, r * 1.64, r * 2.4, r * 0.62)
    shards(ctx, path, { gold: 4, amber: 3.4, pale: 1.6 }, Math.max(15, r * 0.5), [x - r, y - r * 1.3, 2 * r, 2.6 * r])
    ctx.fillStyle = '#000'
    if (r > 40) for (const k of [-0.45, 0.45]) ctx.fillRect(x - r, y + k * r * 1.2 - 3, 2 * r, 6)
  }
  return canvas
}

function celomanca(): HTMLCanvasElement {
  const [canvas, ctx] = blank()
  const w = 214
  const h = 292
  seed = 11
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 3; i++) {
      const x = 115 + i * (w + 76)
      const y = 38 + j * (h + 36)
      const odd = (i + j) % 2 === 1
      shards(ctx, rounded(x, y, w, h, 12), odd ? { azure: 5, pale: 1 } : { yellow: 4, pale: 1 }, 26, [x, y, w, h])
      lead(ctx, rounded(x + 24, y + 24, w - 48, h - 48, 6))
      const inner: Box = [x + 31, y + 31, w - 62, h - 62]
      shards(ctx, rounded(...inner, 4), odd ? { yellow: 5, pale: 1.4 } : { azure: 6, blue: 1.5, pale: 0.7 }, 38, inner)
    }
  }
  return canvas
}

function saloneAuto(): HTMLCanvasElement {
  const [canvas, ctx] = blank()
  const box: Box = [20, 340, 984, 350]
  seed = 23
  shards(ctx, rounded(...box, [70, 70, 6, 6]), { leaf: 5, pale: 2, green: 1 }, 112, box)
  ctx.fillStyle = '#000'
  ctx.fillRect(20, 452, 984, 20)
  for (const x of [266, 512, 758]) ctx.fillRect(x - 13, 340, 26, 350)
  return canvas
}

function others(): HTMLCanvasElement {
  const [canvas, ctx] = blank()
  seed = 5
  shards(ctx, disc(176, 512, 146), { turquoise: 5, pale: 0.8 }, 30, [30, 366, 292, 292])
  lead(ctx, disc(176, 512, 92))
  shards(ctx, disc(176, 512, 84), { turquoise: 2, pale: 2 }, 34, [92, 428, 168, 168])

  const lozenge = new Path2D()
  lozenge.moveTo(512, 384)
  lozenge.lineTo(640, 512)
  lozenge.lineTo(512, 640)
  lozenge.lineTo(384, 512)
  lozenge.closePath()
  ctx.save()
  ctx.translate(512, 512)
  ctx.scale(1, 1.65)
  ctx.translate(-512, -512)
  tiles(ctx, lozenge, { violet: 6, pale: 1 }, 45.25, [384, 384, 256, 256], Math.PI / 4)
  ctx.restore()

  tiles(ctx, rounded(712, 376, 272, 272, 4), { pink: 5, pale: 1.2 }, 54.4, [712, 376, 272, 272])
  return canvas
}

function bareArch(): HTMLCanvasElement {
  const [canvas, ctx] = blank()
  const path = new Path2D()
  path.moveTo(250, 980)
  path.lineTo(250, 470)
  path.quadraticCurveTo(262, 180, 512, 50)
  path.quadraticCurveTo(762, 180, 774, 470)
  path.lineTo(774, 980)
  path.closePath()
  ctx.fillStyle = 'rgb(150,146,138)'
  ctx.fill(path)
  return canvas
}

export const WINDOWS = {
  nosey,
  lanterne,
  celomanca,
  'salone-auto': saloneAuto,
  altri: others,
  arch: bareArch,
} as const

export type WindowName = keyof typeof WINDOWS

export const PLASTER_SIZE = 512

export function plaster(): Uint8Array<ArrayBuffer> {
  const n = PLASTER_SIZE
  const height = new Float32Array(n * n)
  const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
  seed = 97
  for (const [cells, strength] of [[4, 1], [7, 0.6], [13, 0.36], [23, 0.24], [43, 0.13], [79, 0.075], [151, 0.045], [256, 0.03]]) {
    const grid = Float32Array.from({ length: cells * cells }, random)
    for (let y = 0; y < n; y++) {
      const v = (y / n) * cells
      const j = Math.floor(v)
      const b = smooth(v - j)
      const row = j * cells
      const nextRow = ((j + 1) % cells) * cells
      for (let x = 0; x < n; x++) {
        const u = (x / n) * cells
        const i = Math.floor(u)
        const a = smooth(u - i)
        const next = (i + 1) % cells
        const top = grid[row + i] * (1 - a) + grid[row + next] * a
        const bottom = grid[nextRow + i] * (1 - a) + grid[nextRow + next] * a
        height[y * n + x] += (top * (1 - b) + bottom * b) * strength
      }
    }
  }
  const data = new Uint8Array(n * n * 4)
  const at = (x: number, y: number) => height[((y + n) % n) * n + ((x + n) % n)]
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4
      data[i] = 128 + (at(x + 1, y) - at(x - 1, y)) * 900
      data[i + 1] = 128 + (at(x, y + 1) - at(x, y - 1)) * 900
      data[i + 2] = (at(x, y) / 2.18) * 255
      data[i + 3] = random() * 255
    }
  }
  return data
}
