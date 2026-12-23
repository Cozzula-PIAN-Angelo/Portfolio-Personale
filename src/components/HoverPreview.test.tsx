import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getProject } from '../content/projects'
import type { Screenshot } from '../content/types'
import { renderApp } from '../test/renderApp'
import { applyTheme } from '../theme/theme'

function mockMedia({ hover, reducedMotion = false }: { hover: boolean; reducedMotion?: boolean }) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('hover: hover') ? hover : query.includes('prefers-reduced-motion: reduce') ? reducedMotion : false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }))
}

const shot: Screenshot = { src: '/img/projects/test-1.jpg', alt: { it: 'x', en: 'x' }, width: 1440, height: 900 }

function withScreenshot(slug: string) {
  const project = getProject(slug)!
  const before = project.screenshots
  project.screenshots = [shot]
  return () => (project.screenshots = before)
}

const rowOf = (name: string) => screen.getAllByText(name)[0].closest('li')!
const preview = () => document.querySelector('[data-testid="hover-preview"]')

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  applyTheme('day')
})

describe('hover preview', () => {
  it('follows the pointer with a featured project’s screenshot on hover devices', () => {
    const restore = withScreenshot('celomanca')
    mockMedia({ hover: true })
    renderApp('/')
    fireEvent.mouseEnter(rowOf('CeloManca'))
    expect(preview()).not.toBeNull()
    expect(preview()?.querySelector('img')).toHaveAttribute('src', shot.src)
    restore()
  })

  it('never previews the "more projects" rows', () => {
    const restore = withScreenshot('mortagotchi')
    mockMedia({ hover: true })
    renderApp('/')
    fireEvent.mouseEnter(rowOf('Mortagotchi'))
    expect(preview()).toBeNull()
    restore()
  })

  it('shows nothing for a project without screenshots', () => {
    mockMedia({ hover: true })
    renderApp('/')
    fireEvent.mouseEnter(rowOf('Lanterne'))
    expect(preview()).toBeNull()
  })

  it('never appears on touch devices, where a tap opens the panel', async () => {
    const restore = withScreenshot('celomanca')
    mockMedia({ hover: false })
    renderApp('/')
    fireEvent.mouseEnter(rowOf('CeloManca'))
    expect(preview()).toBeNull()
    restore()
    await userEvent.click(document.querySelector<HTMLElement>('a[data-slug="nosey"]')!)
    expect(screen.getByRole('dialog', { name: 'NoseY' })).toBeInTheDocument()
  })
})

describe('pointer glow', () => {
  it('lights the night on hover devices', () => {
    mockMedia({ hover: true })
    applyTheme('night')
    renderApp('/')
    expect(document.querySelector('[data-testid="pointer-glow"]')).not.toBeNull()
  })

  it('is off on touch devices', () => {
    mockMedia({ hover: false })
    applyTheme('night')
    renderApp('/')
    expect(document.querySelector('[data-testid="pointer-glow"]')).toBeNull()
  })

  it('is off with reduced motion', () => {
    mockMedia({ hover: true, reducedMotion: true })
    applyTheme('night')
    renderApp('/')
    expect(document.querySelector('[data-testid="pointer-glow"]')).toBeNull()
  })

  it('is off by day', () => {
    mockMedia({ hover: true })
    renderApp('/')
    expect(document.querySelector('[data-testid="pointer-glow"]')).toBeNull()
  })
})
