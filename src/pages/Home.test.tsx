import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { materials } from '../content/materials'
import type { Materials } from '../content/types'
import { STOPS } from '../scene/stops'
import { renderApp } from '../test/renderApp'

const original: Materials = structuredClone(materials)

function setMaterials(patch: Partial<Materials>) {
  Object.assign(materials, patch)
}

afterEach(() => {
  Object.assign(materials, structuredClone(original))
  vi.restoreAllMocks()
})

describe('Home — hero', () => {
  it('opens with the headline, text only', () => {
    renderApp('/')
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1).toHaveTextContent('Interfacce che si capiscono al primo sguardo.')
    expect(h1.querySelector('img')).toBeNull()
  })

  it('tells a recruiter at once: junior, first role, remote, where', () => {
    renderApp('/')
    const hero = screen.getByRole('region', { name: /Interfacce/ })
    expect(hero).toHaveTextContent('junior')
    expect(hero).toHaveTextContent('primo ruolo')
    expect(hero).toHaveTextContent('da remoto')
    expect(hero).toHaveTextContent('Alessandria')
    expect(hero).toHaveTextContent('manga')
  })

  it('tells the same in English', () => {
    renderApp('/en')
    const hero = screen.getByRole('region', { name: /Interfaces/ })
    expect(hero).toHaveTextContent('junior')
    expect(hero).toHaveTextContent('first role')
    expect(hero).toHaveTextContent('remote')
    expect(hero).toHaveTextContent('Alessandria')
  })

  it('shows the portrait beside skills and journey, and nothing in its place without a photo', () => {
    setMaterials({ photo: '/img/me/angelo.webp' })
    const { unmount } = renderApp('/')
    const photo = within(screen.getByRole('region', { name: 'Competenze' })).getByRole('img', { name: 'Angelo Cozzula' })
    expect(photo).toHaveAttribute('src', '/img/me/angelo.webp')
    unmount()

    setMaterials({ photo: null })
    renderApp('/')
    expect(screen.queryByRole('img', { name: 'Angelo Cozzula' })).toBeNull()
  })

  it('never shows text still to be written', () => {
    const { container } = renderApp('/')
    expect(container).not.toHaveTextContent('Testo da fornire')
  })

  it('shows a disabled "CV in arrivo" button while there is no CV', () => {
    setMaterials({ cv: {} })
    renderApp('/')
    const buttons = screen.getAllByRole('button', { name: /CV in arrivo/ })
    for (const b of buttons) {
      expect(b).toHaveAttribute('aria-disabled', 'true')
      expect(b).not.toHaveAttribute('href')
    }
  })

  it('downloads the CV once it exists', () => {
    setMaterials({ cv: { it: '/cv/cv-it.pdf' } })
    renderApp('/')
    const [link] = screen.getAllByRole('link', { name: /Scarica il CV/ })
    expect(link).toHaveAttribute('href', '/cv/cv-it.pdf')
    expect(link).toHaveAttribute('download')
  })

  it('marks email and LinkedIn as coming soon until they exist, without links', () => {
    setMaterials({ email: null, linkedin: null })
    const { container } = renderApp('/')
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull()
    expect(container.querySelector('a[href*="linkedin.com"]')).toBeNull()
    expect(screen.getAllByText('Email in arrivo').length).toBeGreaterThan(0)
    expect(screen.getAllByText('LinkedIn in arrivo').length).toBeGreaterThan(0)
  })

  it('makes "Guarda i progetti" the primary action while there is no CV', () => {
    setMaterials({ cv: {} })
    renderApp('/')
    const hero = screen.getByRole('region', { name: /Interfacce/ })
    const actions = hero.querySelectorAll('[data-action]')
    expect(actions[0]).toHaveTextContent('Guarda i progetti')
    expect(actions[0]).toHaveAttribute('data-action', 'primary')
    expect(actions[1]).toHaveTextContent('CV in arrivo')
  })

  it('makes the CV the primary action once it exists', () => {
    setMaterials({ cv: { it: '/cv/cv-it.pdf' } })
    renderApp('/')
    const hero = screen.getByRole('region', { name: /Interfacce/ })
    const actions = hero.querySelectorAll('[data-action]')
    expect(actions[0]).toHaveTextContent('Scarica il CV')
    expect(actions[0]).toHaveAttribute('data-action', 'primary')
    expect(actions[1]).toHaveTextContent('Guarda i progetti')
  })

  it('shows email and LinkedIn once they exist', () => {
    setMaterials({ email: 'angelo@example.com', linkedin: 'https://www.linkedin.com/in/example' })
    const { container } = renderApp('/')
    expect(container.querySelector('a[href="mailto:angelo@example.com"]')).not.toBeNull()
    expect(container.querySelector('a[href="https://www.linkedin.com/in/example"]')).not.toBeNull()
  })

  it('never renders a dead "#" link', () => {
    const { container } = renderApp('/')
    expect(container.querySelector('a[href="#"]')).toBeNull()
  })
})

describe('Home — project index', () => {
  it('links the four featured projects to their panel and leaves the others as plain rows', () => {
    const { container } = renderApp('/')
    for (const slug of ['lanterne', 'nosey', 'celomanca', 'salone-auto']) {
      expect(container.querySelector(`a[href="/progetti/${slug}"]`), slug).not.toBeNull()
    }
    for (const slug of ['nubla-ai-chat', 'linkedin-clone', 'mortagotchi']) {
      expect(container.querySelector(`a[href="/progetti/${slug}"]`), slug).toBeNull()
    }
    const index = screen.getByRole('region', { name: 'Progetti' })
    expect(within(index).getAllByRole('listitem')).toHaveLength(7)
  })

  it('gives every stop of the scene a section on the page, in order', () => {
    const { container } = renderApp('/')
    expect([...container.querySelectorAll('main > section')].map((s) => s.id)).toEqual([...STOPS])
    for (const link of container.querySelectorAll('[data-light]')) {
      expect(container.querySelector(link.getAttribute('href')!), link.textContent!).not.toBeNull()
    }
  })

  it('labels the group projects', () => {
    renderApp('/')
    expect(screen.getAllByText('Progetto di gruppo')).toHaveLength(2)
  })

  it('speaks English on /en', () => {
    const { container } = renderApp('/en')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('at first glance')
    expect(container.querySelector('a[href="/en/projects/nosey"]')).not.toBeNull()
  })
})

describe('Home — mobile menu', () => {
  it('toggles the section menu', async () => {
    renderApp('/')
    const button = screen.getByRole('button', { name: 'Menu' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    const menu = screen.getByRole('list', { name: 'Menu' })
    expect(within(menu).getAllByRole('link').map((a) => a.textContent)).toEqual(['Progetti', 'Percorso', 'Contatti'])
  })
})
