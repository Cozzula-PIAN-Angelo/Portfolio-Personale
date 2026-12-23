import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../test/renderApp'

afterEach(() => vi.restoreAllMocks())

const location = () => screen.getByTestId('location').textContent

describe('ProjectPanel — content', () => {
  it('opens NoseY from its link with the fixed structure', () => {
    renderApp('/progetti/nosey')
    const dialog = screen.getByRole('dialog', { name: 'NoseY' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(within(dialog).getByText('Progetto di gruppo')).toBeInTheDocument()
    expect(within(dialog).getAllByRole('listitem').filter((li) => li.closest('[data-points]'))).toHaveLength(3)
    expect(within(dialog).getByRole('link', { name: /Vedi il codice/ })).toHaveAttribute('href', 'https://github.com/Cozzula-PIAN-Angelo/NoseY')
    expect(within(dialog).getByRole('link', { name: /Leggi il README/ })).toBeInTheDocument()
  })

  it('links a sleeping demo with a warning that it may take a while', () => {
    renderApp('/progetti/celomanca')
    const dialog = screen.getByRole('dialog', { name: 'CeloManca' })
    const demo = within(dialog).getByRole('link', { name: /Apri la demo/ })
    expect(demo).toHaveAttribute('href', 'https://scintilla-fe.onrender.com')
    expect(demo).toHaveAttribute('data-action', 'secondary')
    expect(within(dialog).getByRole('link', { name: /Vedi il codice/ })).toHaveAttribute('data-action', 'primary')
    expect(within(dialog).getByText(/in pausa o offline/)).toBeInTheDocument()
  })

  it('shows no image for a project without screenshots', () => {
    renderApp('/progetti/lanterne')
    expect(within(screen.getByRole('dialog')).queryByRole('img')).toBeNull()
  })

  it('has no demo link for a project without a demo', () => {
    renderApp('/progetti/salone-auto')
    expect(within(screen.getByRole('dialog')).queryByRole('link', { name: /Apri la demo/ })).toBeNull()
  })

  it('speaks English under /en', () => {
    renderApp('/en/projects/nosey')
    const dialog = screen.getByRole('dialog', { name: 'NoseY' })
    expect(within(dialog).getByText('Group project')).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: /See the code/ })).toBeInTheDocument()
  })
})

describe('ProjectPanel — closing', () => {
  it('closes with Escape back to the home', async () => {
    renderApp('/progetti/nosey')
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(location()).toBe('/')
  })

  it('still closes with Escape after a click moved focus out of the dialog', async () => {
    renderApp('/progetti/nosey')
    ;(document.activeElement as HTMLElement).blur()
    expect(document.activeElement).toBe(document.body)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(location()).toBe('/')
  })

  it('closes when clicking outside', async () => {
    renderApp('/progetti/nosey')
    fireEvent.click(screen.getByTestId('panel-backdrop'))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(location()).toBe('/')
  })

  it('closes with the browser back button after opening from the index', async () => {
    renderApp('/')
    await userEvent.click(document.querySelector<HTMLElement>('a[data-slug="nosey"]')!)
    expect(screen.getByRole('dialog', { name: 'NoseY' })).toBeInTheDocument()
    await userEvent.click(screen.getByTestId('history-back'))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(location()).toBe('/')
  })

  it('returns focus to the row it was opened from', async () => {
    renderApp('/')
    const row = document.querySelector<HTMLElement>('a[data-slug="nosey"]')!
    await userEvent.click(row)
    await userEvent.keyboard('{Escape}')
    expect(document.activeElement).toBe(document.querySelector('a[data-slug="nosey"]'))
  })
})

describe('ProjectPanel — focus', () => {
  it('moves focus into the dialog and keeps Tab inside it', async () => {
    renderApp('/progetti/nosey')
    const dialog = screen.getByRole('dialog')
    expect(dialog.contains(document.activeElement)).toBe(true)
    for (let i = 0; i < 12; i++) {
      await userEvent.tab()
      expect(dialog.contains(document.activeElement)).toBe(true)
    }
    await userEvent.tab({ shift: true })
    expect(dialog.contains(document.activeElement)).toBe(true)
  })
})

describe('ProjectPanel — unknown slugs', () => {
  it('shows the Italian 404 for /progetti/pippo', () => {
    renderApp('/progetti/pippo')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByText(/finestra è senza vetri/)).toBeInTheDocument()
  })

  it('shows the English 404 for /en/projects/pippo', () => {
    renderApp('/en/projects/pippo')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByText(/window has no glass/)).toBeInTheDocument()
  })
})
