import { describe, expect, it } from 'vitest'
import { getProject, projects } from './projects'
import { skills } from './skills'
import { journey } from './journey'

const featuredSlugs = ['lanterne', 'nosey', 'celomanca', 'salone-auto']
const otherSlugs = ['nubla-ai-chat', 'linkedin-clone', 'mortagotchi']

describe('projects', () => {
  it('has unique slugs', () => {
    const slugs = projects.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('lists the four featured projects first, in order, then the three others', () => {
    expect(projects.map((p) => p.slug)).toEqual([...featuredSlugs, ...otherSlugs])
    expect(projects.filter((p) => p.featured).map((p) => p.slug)).toEqual(featuredSlugs)
  })

  it('gives every featured project three non-empty points in both languages', () => {
    for (const p of projects.filter((x) => x.featured)) {
      for (const locale of ['it', 'en'] as const) {
        expect(p.points?.[locale], `${p.slug}.${locale}`).toHaveLength(3)
        for (const point of p.points![locale]) expect(point.trim()).not.toBe('')
      }
    }
  })

  it('marks only NoseY and LinkedIn Clone as group projects', () => {
    expect(projects.filter((p) => p.group).map((p) => p.slug)).toEqual(['nosey', 'linkedin-clone'])
  })

  it('flags the Render demo as slow to wake', () => {
    expect(projects.filter((p) => p.demoSleeps).map((p) => p.slug)).toEqual(['celomanca'])
  })

  it('links only demos that are online (NoseY’s Render deploy returns 404 since Dec 2026)', () => {
    expect(projects.filter((p) => p.demoUrl).map((p) => p.slug)).toEqual(['celomanca', 'mortagotchi'])
  })

  it('points every repo at Angelo’s GitHub', () => {
    for (const p of projects) expect(p.repoUrl).toMatch(/^https:\/\/github\.com\/Cozzula-PIAN-Angelo\//)
  })

  it('has a one-line summary in both languages', () => {
    for (const p of projects) {
      expect(p.summary.it.trim()).not.toBe('')
      expect(p.summary.en.trim()).not.toBe('')
    }
  })

  it('finds a project by slug and returns undefined for unknown ones', () => {
    expect(getProject('nosey')?.name).toBe('NoseY')
    expect(getProject('pippo')).toBeUndefined()
  })
})

describe('skills', () => {
  it('has the four groups, AI last', () => {
    expect(skills.map((g) => g.id)).toEqual(['frontend', 'backend', 'tools', 'ai'])
    expect(skills[0].items).toEqual([
      'HTML', 'CSS/SCSS', 'JavaScript', 'TypeScript', 'React', 'Redux Toolkit', 'Next.js', 'Tailwind CSS', 'Vite', 'PWA',
    ])
    expect(skills[1].items).toEqual([
      'Java', 'Spring Boot', 'Spring Security + JWT', 'JPA', 'PostgreSQL', 'REST', 'WebSocket/STOMP',
    ])
    expect(skills[2].items).toEqual(['Git/GitHub', 'Docker', 'Vitest', 'Playwright', 'Postman', 'Firebase', 'Render'])
    expect(skills[3].items).toEqual(['Claude', 'Claude Code', 'Gemini API'])
  })
})

describe('journey', () => {
  it('has Epicode and the pre-Epicode experience, with no placeholders left', () => {
    expect(journey.map((e) => e.id)).toEqual(['epicode', 'before'])
    expect(journey.some((e) => e.placeholder)).toBe(false)
  })
})
