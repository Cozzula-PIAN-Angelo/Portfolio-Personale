export const STOPS = ['top', 'progetti', 'lanterne', 'nosey', 'celomanca', 'salone-auto', 'altri', 'percorso', 'contatti'] as const
export type StopId = (typeof STOPS)[number]
export const LAST = STOPS.length - 1
export const OTHERS = STOPS.indexOf('altri')

const MEDALLION_OF_STOP = [0, 1, 2, 3, 4, 5, 7, 9, 10]
const STOP_OF_MEDALLION: StopId[] = ['top', 'progetti', 'lanterne', 'nosey', 'celomanca', 'salone-auto', 'altri', 'altri', 'altri', 'percorso']

export type PagePoint = readonly [y: number, stop: number]

export function progressAt(y: number, offsets: readonly number[]): number {
  const last = offsets.length - 1
  const pos = Math.min(y, offsets[last])
  let i = 0
  while (i < last - 1 && pos >= offsets[i + 1]) i++
  return i + Math.min(1, Math.max(0, (pos - offsets[i]) / (offsets[i + 1] - offsets[i] || 1)))
}

const threshold = (i: number) => (i ? 0.5 : 0.22)

export function settleStop(current: number, progress: number): number {
  let stop = current < 0 ? Math.round(progress) : current
  while (stop < LAST && progress > stop + threshold(stop) + 0.04) stop++
  while (stop > 0 && progress < stop - 1 + threshold(stop - 1) - 0.04) stop--
  return stop
}

export function medallionFor(stop: number, hovered: number): number {
  return hovered && (stop === 1 || stop === OTHERS) ? hovered : MEDALLION_OF_STOP[stop]
}

export function medallionOfLight(light: string): number {
  const [name, pane] = light.split(':')
  return name === 'altri' ? OTHERS + Number(pane) : STOPS.indexOf(name as StopId)
}

export function stopAtMedallion(turn: number, x: number, y: number): StopId {
  const n = Math.round(turn + (Math.atan2(x, y) * 5) / Math.PI)
  return STOP_OF_MEDALLION[((n % 10) + 10) % 10]
}

export function pagePoints(sections: readonly { top: number; content: number; visible: number }[], maxScroll: number): PagePoint[] {
  const points: PagePoint[] = []
  sections.forEach(({ top, content, visible }, stop) => {
    const start = Math.min(top, maxScroll)
    const end = Math.min(maxScroll, start + content - visible)
    points.push([start, stop])
    if (end - start <= 8) return
    for (let y = start + visible * 0.8; ; y += visible * 0.8) {
      points.push([Math.min(y, end), stop])
      if (y >= end) break
    }
  })
  return points
}

export function nextPoint(points: readonly PagePoint[], y: number, direction: number): PagePoint | undefined {
  return direction > 0 ? points.find((p) => p[0] > y + 4) : points.filter((p) => p[0] < y - 4).pop()
}

export function nearestPoint(points: readonly PagePoint[], y: number): PagePoint {
  return points.reduce((best, p) => (Math.abs(p[0] - y) < Math.abs(best[0] - y) ? p : best))
}

export class WheelGesture {
  private lastTime = -Infinity
  private lastDelta = 0
  private sum = 0
  private spent = false

  feed(delta: number, now: number, moving: boolean, arrivedAt: number): -1 | 0 | 1 {
    const size = Math.abs(delta)
    const lastSize = Math.abs(this.lastDelta)
    const tail = now - arrivedAt < 700 && size <= lastSize && size < 40
    const fresh =
      !tail &&
      (now - this.lastTime > 180 || size > lastSize * 1.25 + 4 || (size >= 40 && delta === this.lastDelta) || delta * this.lastDelta < 0)
    this.lastTime = now
    this.lastDelta = delta
    if (moving) {
      this.sum = 0
      this.spent = true
      return 0
    }
    if (this.spent && !fresh) return 0
    if (this.spent) this.sum = 0
    this.spent = false
    this.sum += delta
    if (Math.abs(this.sum) < 20) return 0
    const direction = this.sum > 0 ? 1 : -1
    this.sum = 0
    this.spent = true
    return direction
  }
}
