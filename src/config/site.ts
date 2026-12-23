import type { Locale, Materials } from '../content/types'

export const SITE_ORIGIN: string = (import.meta.env.VITE_SITE_ORIGIN ?? 'https://cozzula-pian-angelo.github.io/Portfolio-Personale').replace(/\/$/, '')

export function withBase(path: string, base: string = import.meta.env.BASE_URL): string {
  return base.replace(/\/$/, '') + path
}

export function stripBase(pathname: string, base: string = import.meta.env.BASE_URL): string {
  const prefix = base.replace(/\/$/, '')
  return prefix && (pathname === prefix || pathname.startsWith(`${prefix}/`)) ? pathname.slice(prefix.length) || '/' : pathname
}

export function resolveCvHref(m: Materials, locale: Locale): string | null {
  const href = m.cv[locale] ?? m.cv.it
  return href ? withBase(href) : null
}

export function isIndexable(m: Materials): boolean {
  return Boolean(m.cv.it && m.photo && m.email && m.linkedin)
}
