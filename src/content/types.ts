export type Locale = 'it' | 'en'
export const LOCALES: readonly Locale[] = ['it', 'en']

export type Localized = Record<Locale, string>

export interface Screenshot {
  src: string
  alt: Localized
  width: number
  height: number
}

export interface Project {
  slug: string
  name: string
  featured: boolean
  group: boolean
  summary: Localized
  points?: Record<Locale, [string, string, string]>
  stack: string[]
  repoUrl: string
  readmeUrl: string
  demoUrl?: string
  demoSleeps?: boolean
  screenshots: Screenshot[]
}

export interface SkillGroup {
  id: 'frontend' | 'backend' | 'tools' | 'ai'
  items: string[]
}

export interface JourneyEntry {
  id: string
  period: Localized
  title: Localized
  body: Localized
  placeholder: boolean
}

export interface Materials {
  cv: Partial<Record<Locale, string>>
  photo: string | null
  email: string | null
  linkedin: string | null
  github: string
}
