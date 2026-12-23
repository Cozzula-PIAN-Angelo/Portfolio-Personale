import { describe, expect, it } from 'vitest'
import type { Materials } from '../content/types'
import { isIndexable, resolveCvHref, stripBase, withBase } from './site'

const complete: Materials = {
  cv: { it: '/cv/cv-it.pdf' },
  photo: '/img/me/angelo.webp',
  email: 'angelo@example.com',
  linkedin: 'https://www.linkedin.com/in/example',
  github: 'https://github.com/Cozzula-PIAN-Angelo',
}

describe('resolveCvHref', () => {
  it('falls back to the Italian CV on the English site', () => {
    expect(resolveCvHref(complete, 'en')).toBe('/cv/cv-it.pdf')
  })

  it('prefers the English CV when it exists', () => {
    expect(resolveCvHref({ ...complete, cv: { it: '/cv/cv-it.pdf', en: '/cv/cv-en.pdf' } }, 'en')).toBe('/cv/cv-en.pdf')
  })

  it('returns null when there is no CV at all', () => {
    expect(resolveCvHref({ ...complete, cv: {} }, 'it')).toBeNull()
  })
})

describe('isIndexable', () => {
  it('is true only when every required material is present', () => {
    expect(isIndexable(complete)).toBe(true)
  })

  it.each([
    ['cv', { cv: {} }],
    ['photo', { photo: null }],
    ['email', { email: null }],
    ['linkedin', { linkedin: null }],
  ])('is false when %s is missing', (_name, patch) => {
    expect(isIndexable({ ...complete, ...patch })).toBe(false)
  })
})

describe('base path', () => {
  it('prefixes public files only when the site lives in a subfolder', () => {
    expect(withBase('/img/a.webp', '/')).toBe('/img/a.webp')
    expect(withBase('/img/a.webp', '/Portfolio-Personale/')).toBe('/Portfolio-Personale/img/a.webp')
  })

  it('removes the subfolder from the address', () => {
    expect(stripBase('/en', '/')).toBe('/en')
    expect(stripBase('/Portfolio-Personale/en', '/Portfolio-Personale/')).toBe('/en')
    expect(stripBase('/Portfolio-Personale/', '/Portfolio-Personale/')).toBe('/')
    expect(stripBase('/Portfolio-Personale', '/Portfolio-Personale/')).toBe('/')
    expect(stripBase('/Portfolio-Personale-2', '/Portfolio-Personale/')).toBe('/Portfolio-Personale-2')
  })
})
