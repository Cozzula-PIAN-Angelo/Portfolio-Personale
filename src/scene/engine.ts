import type { Theme } from '../theme/theme'
import { blank, PLASTER_SIZE, plaster, WINDOWS, type WindowName } from './glass'
import { loadImage, program, texture } from './gl'
import medallionPanesUrl from './img/medallion-panes.webp'
import medallionsUrl from './img/medallions.webp'
import rosePanesUrl from './img/rose-panes.webp'
import roseUrl from './img/rose.webp'
import wheelPanesUrl from './img/wheel-panes.webp'
import wheelUrl from './img/wheel.webp'
import { lerp, smoothstep, springTo, type Spring } from './motion'
import { createPager } from './pager'
import { ROOM, ROSE, WALL } from './shaders'
import { LAST, medallionFor, medallionOfLight, OTHERS, progressAt, settleStop, stopAtMedallion, STOPS } from './stops'

type Vec3 = [number, number, number]

interface Light {
  window: WindowName | 'rose'
  y: number
  tallY?: number
  sun: Vec3
  blur?: number
  power?: number
  tallPower?: number
}

export interface SceneElements {
  room: HTMLCanvasElement
  rose: HTMLCanvasElement
  wheel: HTMLElement
  veil: HTMLElement
}

export interface SceneHandle {
  setTheme(theme: Theme): void
  setPaused(paused: boolean): void
  refresh(): void
  destroy(): void
}

const LIGHTS: (Light | null)[] = [
  null,
  { window: 'rose', y: 1.12, sun: [0.6, 0.46, 0.66] },
  { window: 'lanterne', y: 1.34, sun: [0.62, 0.5, 0.62], power: 0.78 },
  { window: 'nosey', y: 1.22, sun: [0.7, 0.58, 0.56] },
  { window: 'celomanca', y: 1.22, sun: [0.56, 0.5, 0.66], power: 0.66 },
  { window: 'salone-auto', y: 1.42, sun: [0.6, 0.5, 0.66], power: 0.68 },
  { window: 'altri', y: 1.62, tallY: 2.12, sun: [0.5, 0.48, 0.7], power: 0.74 },
  { window: 'arch', y: 1.25, sun: [0.62, 0.5, 0.62], blur: 0.55, power: 0.035, tallPower: 0.012 },
  null,
]
const LOST_LIGHT: Light = { window: 'arch', y: 1.25, sun: [0.62, 0.5, 0.62], blur: 0.07, power: 0.3, tallPower: 0.2 }

const WORDS = 'main h1, main h2, main h3, main p, main dt, main dd, main li a, main [data-actions] > *'
const root = document.documentElement

const normalize = (v: Vec3): Vec3 => {
  const length = Math.hypot(...v)
  return [v[0] / length, v[1] / length, v[2] / length]
}

const breathe = () => new Promise<void>((resolve) => setTimeout(resolve))

function dimmed(image: HTMLImageElement): HTMLCanvasElement {
  const [canvas, ctx] = blank()
  ctx.filter = 'saturate(1.3) contrast(1.2) brightness(.45)'
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}

function glowing(image: HTMLImageElement): HTMLCanvasElement {
  const [canvas, ctx] = blank(512)
  ctx.fillStyle = '#04050a'
  ctx.fillRect(0, 0, 512, 512)
  ctx.drawImage(image, 0, 0, 512, 512)
  return canvas
}

export async function createScene(el: SceneElements, initialTheme: Theme): Promise<SceneHandle> {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const roomGl = el.room.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  const roseGl = el.rose.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true })
  if (!roomGl || !roseGl) throw new Error('WebGL2 unavailable')
  const gl = roomGl
  const g2 = roseGl

  const [rose, wheel, medallions, rosePanes, wheelPanes, medallionPanes] = await Promise.all(
    [roseUrl, wheelUrl, medallionsUrl, rosePanesUrl, wheelPanesUrl, medallionPanesUrl].map(loadImage),
  )

  const room = program(gl, ROOM)
  const wall = program(gl, WALL)
  gl.bindVertexArray(gl.createVertexArray())
  await breathe()

  const lightTextures = { rose: texture(gl, 0, dimmed(rose)) } as Record<WindowName | 'rose', WebGLTexture>
  for (const name of Object.keys(WINDOWS) as WindowName[]) {
    lightTextures[name] = texture(gl, 1, WINDOWS[name]())
    await breathe()
  }
  const relief = { data: plaster(), size: PLASTER_SIZE }
  await breathe()
  texture(gl, 2, relief, { srgb: false, repeat: true })
  texture(gl, 3, glowing(rose))
  gl.useProgram(room.program)
  gl.uniform1i(room.at.tA, 0)
  gl.uniform1i(room.at.tB, 1)
  gl.uniform1i(room.at.tP, 2)
  gl.useProgram(wall.program)
  gl.uniform1i(wall.at.tW, 3)
  gl.uniform1i(wall.at.tP, 2)

  const glass = program(g2, ROSE)
  g2.useProgram(glass.program)
  g2.bindVertexArray(g2.createVertexArray())
  const samplers = ['tH', 'tB', 'tA', 'tP', 'tI', 'tIB', 'tIA']
  ;[rose, wheel, medallions].forEach((image, unit) => texture(g2, unit, image, { premultiply: true }))
  texture(g2, 3, relief, { srgb: false, repeat: true })
  ;[rosePanes, wheelPanes, medallionPanes].forEach((image, i) => texture(g2, 4 + i, image, { srgb: false, mipmaps: false }))
  samplers.forEach((name, unit) => g2.uniform1i(glass.at[name], unit))
  g2.uniform1f(glass.at.uG, 1)
  await breathe()

  const abort = new AbortController()
  const { signal } = abort
  const start = performance.now()
  const tilt = [0, 0]
  const tiltTo = [0, 0]
  const progressSpring: Spring = { x: 0, v: 0 }
  const morphSpring: Spring = { x: 0, v: 0 }
  const turnSpring: Spring = { x: 0, v: 0 }
  const panes: Vec3 = [1, 1, 1]
  const panesTo: Vec3 = [1, 1, 1]
  const peek = { stop: 0, panes: [1, 1, 1] as Vec3, power: 0, wantStop: 0, wantPanes: [1, 1, 1] as Vec3 }

  let resolution = Math.min(devicePixelRatio || 1, 1.5)
  let width = 0
  let height = 0
  let headline = 400
  let closing = 400
  let words: [left: number, top: number, right: number, bottom: number][] = []
  let stop = -1
  let position = 0
  let morph = 0
  let turn: number | null = null
  let hoveredMedallion = 0
  let hot: Element | null = null
  let edges = ''
  let crossing = 0
  let passing = 0
  let veiled = 0
  let brightness = 1
  let day = initialTheme === 'day' ? 1 : 0
  let dayTo = day
  let jumping = false
  let paused = false
  let frame = 0
  let lastRaf = start
  let lastDraw = start
  let slow = 0

  const lost = () => !document.getElementById(STOPS[0])
  const tall = () => width / height < 0.8
  const fadeIn = () => (still ? 1 : smoothstep(0, 1.6, (performance.now() - start) / 1000))
  const seconds = () => (still ? 20 : (performance.now() - start) / 1000)

  function progress(): number {
    if (lost()) return 0
    const most = root.scrollHeight - innerHeight
    return progressAt(scrollY, STOPS.map((id) => Math.min(document.getElementById(id)?.offsetTop ?? 0, most)))
  }

  function goToStop(target: number) {
    const section = document.getElementById(STOPS[target])
    if (!section) return
    peek.wantStop = 0
    section.tabIndex = -1
    if (still || Math.abs(target - position) < 1.3) {
      section.focus({ preventScroll: true })
      pager.moveToStop(target)
      return
    }
    jumping = true
    root.classList.add('scene-jump')
    setTimeout(() => {
      section.focus({ preventScroll: true })
      section.scrollIntoView({ behavior: 'instant' })
      stop = -1
      position = progressSpring.x = currentStop()
      progressSpring.v = 0
      jumping = false
      root.classList.remove('scene-jump')
    }, 380)
  }

  const pager = createPager({
    still,
    signal,
    goToStop,
    wheelHeight: () => el.wheel.offsetHeight,
    blocked: () => paused || jumping || lost(),
  })

  function currentStop(): number {
    const heading = pager.heading()
    stop = heading ?? settleStop(stop, progress())
    return stop
  }

  function resize() {
    width = innerWidth
    height = innerHeight
    el.room.width = Math.floor(width * resolution)
    el.room.height = Math.floor(height * resolution)
    const k = Math.min(devicePixelRatio || 1, 2) * Math.min(1, resolution * 1.25)
    el.rose.width = Math.floor(width * k)
    el.rose.height = Math.floor(height * k)
    gl.viewport(0, 0, el.room.width, el.room.height)
    g2.viewport(0, 0, el.rose.width, el.rose.height)
  }

  function measure() {
    words = []
    for (const node of document.querySelectorAll(WORDS)) {
      const range = document.createRange()
      range.selectNodeContents(node)
      const box = range.getBoundingClientRect()
      if (!box.width) continue
      words.push([box.left, box.top + scrollY, box.right, box.bottom + scrollY])
      if (node.matches('#top h1')) headline = box.top + scrollY
      if (node.matches('#contatti h2')) closing = box.top + scrollY
    }
  }

  function markSection() {
    const at = progress()
    const current = Math.round(at)
    root.classList.toggle('scene-scrolled', scrollY > 24 && at < LAST - 0.02)
    for (const link of document.querySelectorAll('[data-nav]')) {
      const id = link.getAttribute('data-nav')
      const active = !lost() && (id === 'progetti' ? current > 0 && current <= OTHERS : STOPS[current] === id)
      if (active) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    }
  }

  function wallPlace(): Vec3 {
    const aspect = width / height
    if (aspect < 0.8) {
      const radius = 0.68 * width
      return [0, 1 - ((headline - radius) * 2) / height, height / 2 / radius]
    }
    const full = Math.min(1.2, 0.715 * aspect)
    return [full - 0.07 * aspect, -0.02, 1 / (full * 0.98)]
  }

  function fadeEdges() {
    const strength = 1 - smoothstep(0, 0.45, morph)
    let mask = 'none'
    if (strength > 0) {
      const black = (alpha: number) => `rgb(0 0 0 / ${(1 - (1 - alpha) * strength).toFixed(3)})`
      const [x, , scale] = wallPlace()
      const edge = 50 + (((x - 1 / scale) * height) / width) * 50
      const words = height + scrollY - (position > LAST / 2 ? closing : headline)
      const top = `linear-gradient(to bottom, ${black(0.18)} 0, ${black(0.3)} 58px, #000 ${tall() ? 120 : 150}px)`
      const side = tall()
        ? `linear-gradient(to top, ${black(0)} ${words + 6}px, #000 ${words + 90}px)`
        : `linear-gradient(to right, ${black(0)} ${(edge - 4).toFixed(2)}%, #000 ${(edge + 3).toFixed(2)}%)`
      mask = `${top}, ${side}`
    }
    if (mask === edges) return
    edges = mask
    el.rose.style.maskImage = mask
  }

  function floorPlace(): Vec3 {
    const radius = ((width < 761 ? Math.min(0.36 * width, 0.2 * height) : Math.min(0.155 * width, 0.27 * height)) * 2) / height
    return [0, -1 - 0.34 * radius, 1 / radius]
  }

  function crossesWords(x: number, y: number, radius: number): boolean {
    return words.some(
      ([left, top, right, bottom]) =>
        top < scrollY + height && bottom > scrollY + 60 && Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom)) < radius,
    )
  }

  function drawRose(dt: number) {
    const from = wallPlace()
    const to = floorPlace()
    const t = seconds()
    const eased = smoothstep(0, 1, morph)
    const fall = eased * eased * (1.6 - 0.6 * eased)
    const radius = Math.exp(lerp(Math.log(1 / from[2]), Math.log(1 / to[2]), eased))
    const x = lerp(from[0], to[0], eased)
    const y = lerp(from[1], to[1], fall)
    const free = 1 - morph
    const angle = ((turn ?? 0) * Math.PI) / 5

    const over = morph < 0.97 && crossesWords(width / 2 + (x * height) / 2, height / 2 - (y * height) / 2 + scrollY, (radius * height) / 2 + (morph > 0.004 ? 34 : 6))
    crossing += ((over ? 1 : 0) - crossing) * (still ? 1 : 1 - Math.exp(-dt * 11))
    passing = crossing * smoothstep(0.02, 0.2, morph)

    fadeEdges()
    el.rose.style.zIndex = morph < 0.97 ? '0' : '1'
    g2.clearColor(0, 0, 0, 0)
    g2.clear(g2.COLOR_BUFFER_BIT)
    g2.uniform2f(glass.at.uR, el.rose.width, el.rose.height)
    g2.uniform1f(glass.at.uT, t)
    g2.uniform1f(glass.at.uM, morph)
    g2.uniform1f(glass.at.uDay, day)
    g2.uniform1f(glass.at.uFade, fadeIn() * (1 - (tall() ? 0.92 : 0.78) * passing))
    g2.uniform3f(glass.at.uV, x, y, 1 / radius)
    g2.uniform2f(glass.at.uAng, Math.cos(angle), Math.sin(angle))
    g2.uniform2f(glass.at.uTilt, (-0.1 + tilt[0] + Math.sin(t * 0.21) * 0.018) * free, (tilt[1] + Math.cos(t * 0.17) * 0.014) * free)
    g2.uniform1f(glass.at.uI, 1.06 * smoothstep(0.2, 0.6, morph))
    g2.uniform1fv(glass.at.uF, Array.from({ length: 10 }, (_, i) => smoothstep(0.45 + i * 0.035, 0.6 + i * 0.035, morph)))
    g2.drawArrays(g2.TRIANGLES, 0, 3)
  }

  function updateRose(dt: number) {
    if (lost()) {
      el.wheel.style.opacity = el.veil.style.opacity = '0'
      el.wheel.style.pointerEvents = 'none'
      g2.clearColor(0, 0, 0, 0)
      g2.clear(g2.COLOR_BUFFER_BIT)
      turn = null
      return
    }
    const at = currentStop()
    const turnTo = medallionFor(at, hoveredMedallion)
    const morphTo = at > 0 && at < LAST ? 1 : 0
    if (still || turn === null) {
      turn = turnSpring.x = turnTo
      morph = morphSpring.x = morphTo
      turnSpring.v = morphSpring.v = 0
    } else if (!jumping) {
      turn = springTo(turnSpring, turnTo, 7, dt)
      morph = Math.min(1, Math.max(0, springTo(morphSpring, morphTo, 4.6, dt)))
      if (Math.abs(morphTo - morph) < 0.002) morph = morphTo
    }
    const shown = smoothstep(0.75, 1, morph)
    el.wheel.style.opacity = el.veil.style.opacity = String(shown)
    el.wheel.style.pointerEvents = shown > 0.5 ? 'auto' : 'none'
    drawRose(dt)
  }

  const presence = (i: number) => (LIGHTS[i] ? smoothstep(i - 0.58, i - 0.08, position) * (1 - smoothstep(i + 0.22, i + 0.64, position)) : 0)

  function setLight(slot: 'A' | 'B', light: Light, strength: number, side: number, shares: Vec3, fixed: boolean) {
    const portrait = tall()
    const away = fixed ? 0 : 1 - strength
    const x = (portrait ? 0.12 : Math.min(1.98, (width / height) * 1.11)) + Math.sin(seconds() * 0.05) * 0.07 + side * 0.9 * away
    const y = ((portrait && light.tallY) || light.y) + (portrait ? 0.05 : 0) + (side < 0 ? 0.8 : -0.7) * away
    const power = (portrait && light.tallPower) || light.power || 1
    gl.activeTexture(slot === 'A' ? gl.TEXTURE0 : gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, lightTextures[light.window])
    gl.uniform4f(room.at[`u${slot}`], x, y, 0, power * strength * brightness * fadeIn())
    gl.uniform3f(room.at[`uL${slot}`], ...normalize(light.sun))
    gl.uniform1f(room.at[`uR${slot}`], light.blur ?? 0.041)
    gl.uniform3f(room.at[`uG${slot}`], ...shares)
  }

  function updateBrightness() {
    let cover = 0
    if (tall()) {
      const shift = progress() - stop
      const leaving = Math.max(smoothstep(0.02, 0.12, shift), smoothstep(0.15, 0.3, -shift))
      for (const [, top, , bottom] of words) {
        const y = (top - scrollY) / height
        if (bottom - scrollY > 64 && y < 0.56) cover = Math.max(cover, 1 - smoothstep(0.2, 0.3, y), leaving * (1 - smoothstep(0.46, 0.56, y)))
      }
    }
    veiled += (cover - veiled) * (still ? 1 : 0.12)
    brightness = (1 - 0.9 * veiled) ** 2.6
  }

  function wordsOnScreen(): [left: number, bottom: number, right: number, top: number] {
    let [left, top, right, bottom] = [1e9, 1e9, -1e9, -1e9]
    for (const word of words) {
      if (word[3] < scrollY + 90 || word[1] > scrollY + height - 40) continue
      left = Math.min(left, word[0])
      top = Math.min(top, word[1] - scrollY)
      right = Math.max(right, word[2])
      bottom = Math.max(bottom, word[3] - scrollY)
    }
    return [(left * 2 - width) / height, 1 - (bottom * 2) / height, (right * 2 - width) / height, 1 - (top * 2) / height]
  }

  function drawWall(up: number) {
    const t = seconds()
    const shown = fadeIn()
    const place = wallPlace()
    gl.useProgram(wall.program)
    if (up < 0.999 || shown < 1) {
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    }
    if (up >= 0.999) {
      gl.clearColor(lerp(0.067, 0.87, day), lerp(0.067, 0.85, day), lerp(0.071, 0.81, day), 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
    }
    gl.uniform1f(wall.at.uDay, day)
    gl.uniform2f(wall.at.uR, el.room.width, el.room.height)
    gl.uniform1f(wall.at.uT, t)
    gl.uniform1f(wall.at.uFade, shown)
    gl.uniform1f(wall.at.uVe, tall() ? 0.97 * Math.max(veiled, passing) : 0)
    gl.uniform1f(wall.at.uEdge, lerp(1.6, -1.6, up))
    gl.uniform2f(wall.at.uTilt, -0.1 + tilt[0] + Math.sin(t * 0.21) * 0.018, tilt[1] + Math.cos(t * 0.17) * 0.014)
    const below = (1 - up) * 1.9
    gl.uniform4f(wall.at.uV, place[0], place[1] + below, place[2], 0)
    gl.uniform1f(wall.at.uRif, tall() ? 0.5 : 1)
    gl.uniform4f(wall.at.uTx, ...wordsOnScreen())
    if (tall()) gl.uniform4f(wall.at.uPr, -0.05, -0.55 + below, 0.62, 0.25)
    else gl.uniform4f(wall.at.uPr, place[0] - 1.62, -0.34 + below, 0.98, 0.38)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  function drawRoom() {
    const noPage = lost()
    const portrait = tall()
    const up = noPage ? 0 : Math.max(1 - smoothstep(0.02, 0.98, position), smoothstep(LAST - 0.55, LAST - 0.03, position))
    if (still) {
      day = dayTo
      panes.splice(0, 3, ...panesTo)
      peek.power = peek.wantStop ? 1 : 0
      if (peek.wantStop) {
        peek.stop = peek.wantStop
        peek.panes = peek.wantPanes
      }
    }
    gl.disable(gl.BLEND)
    gl.useProgram(room.program)
    gl.uniform1f(room.at.uDay, day)
    gl.uniform2f(room.at.uR, el.room.width, el.room.height)
    gl.uniform1f(room.at.uT, seconds())
    gl.uniform1f(room.at.uOn, 1)
    gl.uniform1f(room.at.uPh, portrait ? 1 : 0)
    if (portrait) gl.uniform3f(room.at.uCam, 0, -0.4 + up * 1.7, 0.53)
    else gl.uniform3f(room.at.uCam, 0, up * 1.7, 0.36)
    for (const slot of ['A', 'B']) {
      gl.uniform4f(room.at[`u${slot}`], 0, 0, 0, 0)
      gl.uniform3f(room.at[`uL${slot}`], 0, 0.5, 0.8)
    }
    updateBrightness()

    if (noPage) setLight('A', LOST_LIGHT, 1, 1, [1, 1, 1], true)
    else {
      const i = Math.min(LAST - 1, Math.floor(position + 0.03))
      const peeking = Math.abs(position - 1) < 0.22 ? peek.power : 0
      const here = LIGHTS[i]
      const next = LIGHTS[i + 1]
      const peeked = LIGHTS[peek.stop]
      if (here) setLight('A', here, presence(i), position < i ? -1 : 1, i === OTHERS ? panes : [1 - peeking, 1 - peeking, 1 - peeking], false)
      if (peeking > 0.003 && peeked) setLight('B', peeked, peeking, 1, peek.panes, true)
      else if (next) setLight('B', next, presence(i + 1), position < i + 1 ? -1 : 1, i + 1 === OTHERS ? panes : [1, 1, 1], false)
    }
    if (up < 0.999) gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (up > 0.001) drawWall(up)
  }

  function ease(dt: number): boolean {
    const by = (k: number) => 1 - Math.exp(-dt * k)
    const target = lost() ? 0 : currentStop()
    if (!jumping) position = springTo(progressSpring, target, 5.2, dt)
    for (const i of [0, 1]) tilt[i] += (tiltTo[i] - tilt[i]) * by(2.5)
    for (const i of [0, 1, 2]) panes[i] += (panesTo[i] - panes[i]) * by(6)
    day += Math.max(-dt, Math.min(dt, dayTo - day))
    const samePeek = peek.stop === peek.wantStop && String(peek.panes) === String(peek.wantPanes)
    if (peek.wantStop && (samePeek || peek.power < 0.03)) {
      peek.stop = peek.wantStop
      peek.panes = peek.wantPanes
      peek.power += (1 - peek.power) * by(5)
    } else peek.power -= peek.power * by(9)
    return (
      Math.abs(target - position) > 0.002 ||
      Math.abs(turnSpring.v) > 0.01 ||
      Math.abs(morphSpring.v) > 0.01 ||
      Math.abs(dayTo - day) > 0.001 ||
      Math.abs(tiltTo[0] - tilt[0]) + Math.abs(tiltTo[1] - tilt[1]) > 0.003 ||
      Math.abs((peek.wantStop ? 1 : 0) - peek.power) > 0.01 ||
      pager.heading() !== null
    )
  }

  let busy = true
  function loop(now: number) {
    frame = requestAnimationFrame(loop)
    const gap = now - lastRaf
    lastRaf = now
    if (paused) {
      lastDraw = now
      return
    }
    if (!busy && fadeIn() === 1 && now - lastDraw < 30 && pager.heading() === null) return
    const dt = Math.min(0.1, Math.max(0, now - lastDraw) / 1000)
    lastDraw = now
    slow = gap > 30 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 50 && resolution > 0.6) {
      resolution *= 0.8
      slow = 0
      resize()
    }
    busy = ease(dt)
    updateRose(dt)
    drawRoom()
  }

  function redraw() {
    if (!still) return
    position = Math.round(progress())
    updateRose(0)
    drawRoom()
  }

  function setHot(next: Element | null) {
    if (next === hot) return
    hot = next
    const light = next?.getAttribute('data-light')
    const row = next?.getAttribute('data-row')
    peek.wantStop = 0
    hoveredMedallion = 0
    panesTo.fill(1)
    if (light) {
      const [name, pane] = light.split(':')
      peek.wantStop = STOPS.findIndex((id) => id === name)
      peek.wantPanes = pane ? ([0, 1, 2].map((i) => (i === Number(pane) ? 1.2 : 0)) as Vec3) : [1, 1, 1]
      hoveredMedallion = medallionOfLight(light)
    } else if (row) {
      for (const i of [0, 1, 2]) panesTo[i] = i === Number(row) ? 1.25 : 0.1
      hoveredMedallion = OTHERS + Number(row)
    }
    redraw()
  }

  const hotspot = (target: EventTarget | null) => (target instanceof Element ? target.closest('[data-light], [data-row]') : null)

  addEventListener('resize', () => {
    resize()
    requestAnimationFrame(() => {
      measure()
      redraw()
    })
  }, { signal })
  addEventListener('scroll', () => {
    markSection()
    redraw()
  }, { passive: true, signal })
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse') setHot(hotspot(e.target))
  }, { signal })
  document.addEventListener('focusin', (e) => {
    if (e.target instanceof Element && e.target.matches(':focus-visible')) setHot(hotspot(e.target))
  }, { signal })
  document.addEventListener('focusout', () => setHot(null), { signal })
  document.addEventListener('click', (e) => {
    const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null
    const target = link ? STOPS.findIndex((id) => `#${id}` === link.getAttribute('href')) : -1
    if (target < 0 || lost()) return
    e.preventDefault()
    setHot(null)
    goToStop(target)
  }, { signal })
  el.wheel.addEventListener('click', (e) => {
    const box = el.wheel.getBoundingClientRect()
    const radius = box.width / 2
    const x = e.clientX - box.left - radius
    const y = box.top + radius - e.clientY
    if (Math.hypot(x, y) <= radius) goToStop(STOPS.indexOf(stopAtMedallion(turn ?? 0, x, y)))
  }, { signal })
  if (!still) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return
      tiltTo[0] = (e.clientX / innerWidth - 0.5) * 0.16
      tiltTo[1] = (e.clientY / innerHeight - 0.5) * 0.12
    }, { signal })
  }

  function destroy() {
    abort.abort()
    cancelAnimationFrame(frame)
    root.classList.remove('scene-jump', 'scene-scrolled')
    delete root.dataset.scene
  }

  for (const canvas of [el.room, el.rose]) {
    canvas.addEventListener('webglcontextlost', () => {
      destroy()
      root.dataset.scene = 'off'
    }, { signal })
  }

  resize()
  measure()
  markSection()
  position = progressSpring.x = lost() ? 0 : currentStop()
  void document.fonts.ready.then(() => {
    if (signal.aborted) return
    measure()
    redraw()
  })
  root.dataset.scene = 'on'
  if (still) redraw()
  else frame = requestAnimationFrame(loop)

  return {
    setTheme(theme) {
      dayTo = theme === 'day' ? 1 : 0
      redraw()
    },
    setPaused(next) {
      paused = next
    },
    refresh() {
      requestAnimationFrame(() => {
        if (signal.aborted) return
        stop = -1
        hot = null
        setHot(null)
        measure()
        markSection()
        busy = true
        redraw()
      })
    },
    destroy,
  }
}
