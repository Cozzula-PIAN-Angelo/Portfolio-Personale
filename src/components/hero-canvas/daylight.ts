const BANDS = [
  { at: 0.52, width: 260, kind: 'light', speed: 0.13, phase: 0 },
  { at: 0.63, width: 70, kind: 'shade', speed: 0.11, phase: 1.7 },
  { at: 0.72, width: 340, kind: 'light', speed: 0.09, phase: 3.1 },
  { at: 0.84, width: 110, kind: 'shade', speed: 0.15, phase: 4.4 },
  { at: 0.95, width: 220, kind: 'light', speed: 0.12, phase: 2.2 },
] as const

const PEAK = { light: 0.95, shade: 0.16 } as const

export function drawDaylight(ctx: CanvasRenderingContext2D, width: number, height: number, t: number): void {
  for (const band of BANDS) {
    const cx = width * band.at + Math.sin(t * band.speed + band.phase) * width * 0.035
    const breathe = 0.75 + 0.25 * Math.sin(t * band.speed * 1.7 + band.phase)
    const peak = band.kind === 'light' ? `rgba(255, 249, 236, ${PEAK.light * breathe})` : `rgba(160, 84, 30, ${PEAK.shade * breathe})`
    const clear = band.kind === 'light' ? 'rgba(255, 249, 236, 0)' : 'rgba(160, 84, 30, 0)'

    ctx.save()
    ctx.translate(cx, height * 0.5)
    ctx.rotate(-0.38)
    const g = ctx.createLinearGradient(-band.width / 2, 0, band.width / 2, 0)
    g.addColorStop(0, clear)
    g.addColorStop(0.5, peak)
    g.addColorStop(1, clear)
    ctx.fillStyle = g
    ctx.fillRect(-band.width / 2, -height * 1.2, band.width, height * 2.4)
    ctx.restore()
  }
}
