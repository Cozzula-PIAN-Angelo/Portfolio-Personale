import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../test/renderApp'

afterEach(() => vi.restoreAllMocks())

describe('NotFound', () => {
  it('shows the window without glass with a way home', () => {
    renderApp('/qualcosa')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('404')
    expect(screen.getByText(/finestra è senza vetri/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Torna alla home/ })).toHaveAttribute('href', '/')
  })

  it('has no section links that lead nowhere', () => {
    const { container } = renderApp('/qualcosa')
    expect(container.querySelector('a[href^="#progetti"], a[href^="#percorso"], a[href^="#contatti"]')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull()
  })

  it('speaks English under /en', () => {
    renderApp('/en/qualcosa')
    expect(screen.getByText(/window has no glass/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Back to the home page/ })).toHaveAttribute('href', '/en')
  })
})
