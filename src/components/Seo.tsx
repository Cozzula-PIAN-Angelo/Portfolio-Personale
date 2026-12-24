import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { SITE_ORIGIN, isIndexable } from '../config/site'
import { materials } from '../content/materials'
import { getProject } from '../content/projects'
import type { Locale } from '../content/types'
import { homePath, localeFromPath, projectSlugFromPath, switchLocalePath } from '../i18n/routes'

export interface HeadTags {
  title: string
  description: string
  canonical: string
  alternates: { hreflang: string; href: string }[]
  robots: string
  ogImage: string
  ogLocale: string
}

const SITE_TITLE: Record<Locale, string> = {
  it: 'Angelo Cozzula — Full stack developer · React, TypeScript e Spring Boot',
  en: 'Angelo Cozzula — Full stack developer · React, TypeScript & Spring Boot',
}

const SITE_DESCRIPTION: Record<Locale, string> = {
  it: 'Portfolio di Angelo Cozzula, full stack developer junior: web app complete con React, TypeScript, Java, Spring Boot e PostgreSQL.',
  en: 'Portfolio of Angelo Cozzula, a junior full stack developer: complete web apps with React, TypeScript, Java, Spring Boot and PostgreSQL.',
}

function isKnownPage(pathname: string): boolean {
  if (pathname === homePath(localeFromPath(pathname))) return true
  const slug = projectSlugFromPath(pathname)
  return Boolean(slug && getProject(slug))
}

export function buildHead(locale: Locale, pathname: string, indexable: boolean): HeadTags {
  const known = isKnownPage(pathname)
  const project = getProject(projectSlugFromPath(pathname) ?? '')
  return {
    title: project ? `${project.name} — Angelo Cozzula` : SITE_TITLE[locale],
    description: project ? project.summary[locale] : SITE_DESCRIPTION[locale],
    canonical: SITE_ORIGIN + (known ? pathname : homePath(locale)),
    alternates: known
      ? [
          { hreflang: 'it', href: SITE_ORIGIN + switchLocalePath(pathname, 'it') },
          { hreflang: 'en', href: SITE_ORIGIN + switchLocalePath(pathname, 'en') },
          { hreflang: 'x-default', href: `${SITE_ORIGIN}/` },
        ]
      : [],
    robots: indexable && known ? 'index, follow' : 'noindex, nofollow',
    ogImage: `${SITE_ORIGIN}/og.jpg`,
    ogLocale: locale === 'en' ? 'en_US' : 'it_IT',
  }
}

function upsert(selector: string, create: () => HTMLElement, attrs: Record<string, string>) {
  let el = document.head.querySelector<HTMLElement>(selector)
  if (!el) {
    el = create()
    document.head.append(el)
  }
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
}

const meta = (key: 'name' | 'property', value: string, content: string) =>
  upsert(`meta[${key}="${value}"]`, () => document.createElement('meta'), { [key]: value, content })

export function Seo() {
  const { pathname } = useLocation()

  useEffect(() => {
    const head = buildHead(localeFromPath(pathname), pathname, isIndexable(materials))
    document.title = head.title
    meta('name', 'description', head.description)
    meta('name', 'robots', head.robots)
    meta('property', 'og:type', 'website')
    meta('property', 'og:title', head.title)
    meta('property', 'og:description', head.description)
    meta('property', 'og:url', head.canonical)
    meta('property', 'og:image', head.ogImage)
    meta('property', 'og:locale', head.ogLocale)
    meta('name', 'twitter:card', 'summary_large_image')
    upsert('link[rel="canonical"]', () => document.createElement('link'), { rel: 'canonical', href: head.canonical })

    for (const el of document.head.querySelectorAll('link[rel="alternate"][hreflang]')) el.remove()
    for (const alt of head.alternates) {
      const link = document.createElement('link')
      link.rel = 'alternate'
      link.hreflang = alt.hreflang
      link.href = alt.href
      document.head.append(link)
    }
  }, [pathname])

  return null
}
