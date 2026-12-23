import { useLocation } from 'react-router'
import type { Locale } from '../content/types'

const PROJECT_SEGMENT: Record<Locale, string> = { it: 'progetti', en: 'projects' }

export function localeFromPath(pathname: string): Locale {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'it'
}

export function homePath(locale: Locale): '/' | '/en' {
  return locale === 'en' ? '/en' : '/'
}

export function projectPath(locale: Locale, slug: string): string {
  return `${locale === 'en' ? '/en' : ''}/${PROJECT_SEGMENT[locale]}/${slug}`
}

export function projectSlugFromPath(pathname: string): string | null {
  const it = pathname.match(/^\/progetti\/([^/]+)\/?$/)
  const en = pathname.match(/^\/en\/projects\/([^/]+)\/?$/)
  return it?.[1] ?? en?.[1] ?? null
}

export function switchLocalePath(pathname: string, to: Locale): string {
  const slug = projectSlugFromPath(pathname)
  return slug ? projectPath(to, slug) : homePath(to)
}

export function resolveInitialLocale(i: {
  pathname: string
  stored: Locale | null
  languages: readonly string[]
}): Locale {
  if (localeFromPath(i.pathname) === 'en') return 'en'
  if (i.stored) return i.stored
  const first = i.languages[0]?.toLowerCase() ?? 'it'
  return first.startsWith('it') ? 'it' : 'en'
}

export function useLocale(): Locale {
  return localeFromPath(useLocation().pathname)
}
