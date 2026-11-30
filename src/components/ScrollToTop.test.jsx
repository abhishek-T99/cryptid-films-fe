import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import ScrollToTop from '@/components/ScrollToTop'

function App() {
  return (
    <MemoryRouter initialEntries={['/']}>
      <ScrollToTop />
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Link to="/movies/features">Feature Films</Link>
              <Link to="/#section">To section</Link>
            </>
          }
        />
        <Route path="/movies/features" element={<p>Features</p>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('ScrollToTop', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('does not move the window on the first render', () => {
    // The initial render is a POP: it is the browser's own restored position,
    // not a navigation the reader just made.
    render(<App />)

    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('puts a newly opened page at the top', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByText('Feature Films'))

    expect(screen.getByText('Features')).toBeInTheDocument()
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('jumps instantly rather than animating', async () => {
    // A navigation that glides through content the reader did not ask to see
    // reads as lag. The two-argument form is always instant.
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByText('Feature Films'))

    for (const call of window.scrollTo.mock.calls) {
      expect(call[0]).not.toMatchObject({ behavior: 'smooth' })
    }
  })

  it('goes to the target of a hash link instead of the top', async () => {
    const scrollIntoView = vi.fn()
    const section = document.createElement('div')
    section.id = 'section'
    section.scrollIntoView = scrollIntoView
    document.body.appendChild(section)

    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByText('To section'))

    expect(scrollIntoView).toHaveBeenCalled()
    expect(window.scrollTo).not.toHaveBeenCalled()

    section.remove()
  })

  it('falls back to the top when the hash matches nothing', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByText('To section'))

    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  })
})
