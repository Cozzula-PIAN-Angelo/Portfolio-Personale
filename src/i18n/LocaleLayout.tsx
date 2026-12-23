import { useEffect, useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { Seo } from '../components/Seo'
import type { Locale } from '../content/types'
import { safeStorage } from '../lib/storage'
import { Scene } from '../scene/Scene'
import i18n from './index'
import { homePath, localeFromPath, resolveInitialLocale } from './routes'

function storedLocale(): Locale | null {
  const v = safeStorage.get('locale')
  return v === 'it' || v === 'en' ? v : null
}

export function LocaleLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const locale = localeFromPath(pathname)
  const checkedInitial = useRef(false)

  useEffect(() => {
    if (checkedInitial.current) return
    checkedInitial.current = true
    if (pathname !== '/') return
    const target = resolveInitialLocale({ pathname, stored: storedLocale(), languages: navigator.languages ?? [] })
    if (target !== 'it') navigate(homePath(target), { replace: true })
  }, [pathname, navigate])

  useLayoutEffect(() => {
    document.documentElement.lang = locale
    if (i18n.language !== locale) void i18n.changeLanguage(locale)
  }, [locale])

  return (
    <>
      <Seo />
      <Outlet />
      <Scene />
    </>
  )
}
