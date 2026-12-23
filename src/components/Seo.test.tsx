import { afterEach, describe, expect, it, vi } from 'vitest'
import { SITE_ORIGIN } from '../config/site'
import { renderApp } from '../test/renderApp'
import { buildHead } from './Seo'

afterEach(() => vi.restoreAllMocks())

describe('buildHead', () => {
  it('builds canonical and language alternates for a project page', () => {
    const head = buildHead('en', '/en/projects/nosey', false)
    expect(head.canonical).toBe(`${SITE_ORIGIN}/en/projects/nosey`)
    expect(head.alternates).toEqual([
      { hreflang: 'it', href: `${SITE_ORIGIN}/progetti/nosey` },
      { hreflang: 'en', href: `${SITE_ORIGIN}/en/projects/nosey` },
      { hreflang: 'x-default', href: `${SITE_ORIGIN}/` },
    ])
    expect(head.title).toContain('NoseY')
    expect(head.ogImage).toBe(`${SITE_ORIGIN}/og.png`)
  })

  it('keeps the site out of search engines until it is ready', () => {
    expect(buildHead('it', '/', false).robots).toBe('noindex, nofollow')
    expect(buildHead('it', '/', true).robots).toBe('index, follow')
  })

  it('has a different title per language', () => {
    expect(buildHead('it', '/', true).title).not.toBe(buildHead('en', '/en', true).title)
  })

  it('never indexes a 404', () => {
    const head = buildHead('it', '/qualcosa', true)
    expect(head.robots).toBe('noindex, nofollow')
    expect(head.alternates).toEqual([])
  })
})

describe('<Seo />', () => {
  it('writes the head tags for the current page', () => {
    renderApp('/en')
    expect(document.title).toBe(buildHead('en', '/en', false).title)
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', `${SITE_ORIGIN}/en`)
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
    expect(document.querySelector('meta[property="og:image"]')).toHaveAttribute('content', `${SITE_ORIGIN}/og.png`)
    expect(document.querySelectorAll('link[rel="alternate"][hreflang]')).toHaveLength(3)
  })
})
