import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from '../lib/contrast'

const css = readFileSync(resolve(__dirname, 'theme.css'), 'utf8').replaceAll('\r\n', '\n')

function tokensFor(selector: string): Record<string, string> {
  const start = css.indexOf(selector)
  if (start === -1) throw new Error(`selector not found: ${selector}`)
  const block = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start))
  const out: Record<string, string> = {}
  for (const m of block.matchAll(/--c-([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) out[m[1]] = m[2]
  return out
}

const themes = {
  day: tokensFor(":root,\n[data-theme='day']"),
  night: tokensFor("[data-theme='night']"),
}

const pairs: [string, string][] = [
  ['ink', 'bg'],
  ['ink-muted', 'bg'],
  ['on-accent', 'accent'],
  ['warm', 'bg'],
  ['quip', 'bg'],
  ['link', 'bg'],
]

describe('photo placeholder label', () => {
  function rule(selector: string) {
    const start = css.indexOf(`${selector} {`)
    if (start === -1) throw new Error(`rule not found: ${selector}`)
    const block = css.slice(start, css.indexOf('}', start))
    return { color: block.match(/color:\s*(#[0-9a-fA-F]{6})/)![1], stops: [...block.matchAll(/#[0-9a-fA-F]{6}/g)].map((m) => m[0]).slice(0, -1) }
  }

  it.each(['.hero-photo-placeholder', "[data-theme='night'] .hero-photo-placeholder"])('meets AA against every gradient stop (%s)', (selector) => {
    const { color, stops } = rule(selector)
    for (const stop of stops) expect(contrastRatio(color, stop), `${color} on ${stop}`).toBeGreaterThanOrEqual(4.5)
  })
})

describe.each(Object.entries(themes))('%s theme tokens', (_name, t) => {
  it.each(pairs)('%s on %s meets WCAG AA (4.5:1)', (fg, bg) => {
    expect(t[fg], `missing --c-${fg}`).toBeDefined()
    expect(t[bg], `missing --c-${bg}`).toBeDefined()
    expect(contrastRatio(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5)
  })
})
