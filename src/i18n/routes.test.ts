import { describe, expect, it } from 'vitest'
import { homePath, localeFromPath, projectPath, resolveInitialLocale, switchLocalePath } from './routes'

describe('locale paths', () => {
  it('reads the locale from the path', () => {
    expect(localeFromPath('/')).toBe('it')
    expect(localeFromPath('/progetti/nosey')).toBe('it')
    expect(localeFromPath('/en')).toBe('en')
    expect(localeFromPath('/en/projects/nosey')).toBe('en')
    expect(localeFromPath('/enigma')).toBe('it')
  })

  it('builds home and project paths', () => {
    expect(homePath('it')).toBe('/')
    expect(homePath('en')).toBe('/en')
    expect(projectPath('it', 'nosey')).toBe('/progetti/nosey')
    expect(projectPath('en', 'nosey')).toBe('/en/projects/nosey')
  })

  it('switches language keeping the open project', () => {
    expect(switchLocalePath('/progetti/nosey', 'en')).toBe('/en/projects/nosey')
    expect(switchLocalePath('/en/projects/nosey', 'it')).toBe('/progetti/nosey')
    expect(switchLocalePath('/', 'en')).toBe('/en')
    expect(switchLocalePath('/en', 'it')).toBe('/')
    expect(switchLocalePath('/en', 'en')).toBe('/en')
  })

  it('sends unknown paths to the home of the other language', () => {
    expect(switchLocalePath('/qualcosa', 'en')).toBe('/en')
  })
})

describe('resolveInitialLocale', () => {
  it('always honours an explicit /en URL', () => {
    expect(resolveInitialLocale({ pathname: '/en', stored: 'it', languages: ['it'] })).toBe('en')
  })

  it('uses the stored choice on /', () => {
    expect(resolveInitialLocale({ pathname: '/', stored: 'en', languages: ['it-IT'] })).toBe('en')
  })

  it('falls back to English when the browser is not Italian', () => {
    expect(resolveInitialLocale({ pathname: '/', stored: null, languages: ['de-DE', 'en'] })).toBe('en')
  })

  it('stays Italian for an Italian browser', () => {
    expect(resolveInitialLocale({ pathname: '/', stored: null, languages: ['it-IT'] })).toBe('it')
  })
})
