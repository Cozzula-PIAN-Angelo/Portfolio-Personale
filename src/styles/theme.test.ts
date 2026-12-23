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
]

describe.each(Object.entries(themes))('%s theme tokens', (_name, t) => {
  it.each(pairs)('%s on %s meets WCAG AA (4.5:1)', (fg, bg) => {
    expect(t[fg], `missing --c-${fg}`).toBeDefined()
    expect(t[bg], `missing --c-${bg}`).toBeDefined()
    expect(contrastRatio(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5)
  })
})
