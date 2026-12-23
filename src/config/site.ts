import type { Locale, Materials } from '../content/types'

export const SITE_ORIGIN: string = (import.meta.env.VITE_SITE_ORIGIN ?? 'https://angelo-cozzula.vercel.app').replace(/\/$/, '')

export function resolveCvHref(m: Materials, locale: Locale): string | null {
  return m.cv[locale] ?? m.cv.it ?? null
}

export function isIndexable(m: Materials): boolean {
  return Boolean(m.cv.it && m.photo && m.email && m.linkedin)
}
