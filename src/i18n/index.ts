import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { stripBase } from '../config/site'
import en from './locales/en.json'
import it from './locales/it.json'
import { localeFromPath } from './routes'

void i18n.use(initReactI18next).init({
  resources: { it: { translation: it }, en: { translation: en } },
  lng: typeof window === 'undefined' ? 'it' : localeFromPath(stripBase(window.location.pathname)),
  fallbackLng: 'it',
  interpolation: { escapeValue: false },
  initAsync: false,
  returnNull: false,
})

export default i18n
