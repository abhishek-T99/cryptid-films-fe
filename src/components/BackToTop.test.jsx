import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import BackToTop from '@/components/BackToTop'

/** jsdom never scrolls, so drive the value the component actually reads. */
function scrollTo(y) {
  act(() => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true })
    window.dispatchEvent(new Event('scroll'))
  })
}

/**
 * Queried by selector, not by role+name: while the control is hidden it is
 * `aria-hidden`, so it has no accessible name and no role query can reach it
 * — which is the behaviour being asserted, not an obstacle to asserting it.
 */
const button = () => document.querySelector('button[aria-label="Back to top"]')

describe('BackToTop', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn()
    scrollTo(0)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('stays out of the way at the top of the page', () => {
    render(<BackToTop />)

    // Out of the tab order as well as invisible: a control you cannot see
    // but can still focus is a trap.
    expect(button()).toHaveAttribute('aria-hidden', 'true')
    expect(button()).toHaveAttribute('tabindex', '-1')
    expect(button().className).toContain('pointer-events-none')
    // Out of the accessibility tree entirely — no role query can reach it.
    expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull()
  })

  it('appears once there is a page worth scrolling back up', () => {
    render(<BackToTop />)

    scrollTo(1200)

    expect(button()).toHaveAttribute('aria-hidden', 'false')
    expect(button()).toHaveAttribute('tabindex', '0')
    expect(button().className).not.toContain('pointer-events-none')
    // And now it IS reachable as a properly named button.
    expect(screen.getByRole('button', { name: 'Back to top' })).toBeInTheDocument()
  })

  it('stays hidden just below the threshold', () => {
    render(<BackToTop />)

    scrollTo(100)

    expect(button()).toHaveAttribute('aria-hidden', 'true')
  })

  it('goes back up when clicked', async () => {
    const user = userEvent.setup()
    render(<BackToTop />)
    scrollTo(1200)

    await user.click(button())

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('jumps rather than glides when the reader asked for less motion', async () => {
    // This is the one control whose entire job is to move the viewport, so
    // the preference matters here more than anywhere else on the page.
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true })
    const user = userEvent.setup()
    render(<BackToTop />)
    scrollTo(1200)

    await user.click(button())

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
  })

  it('stops listening to scroll when it unmounts', () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    const { unmount } = render(<BackToTop />)

    unmount()

    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function))
  })
})
