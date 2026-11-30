import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import HeroCarousel from '@/components/home/HeroCarousel'

const slide = (slug, title, extra = {}) => ({
  slug,
  title,
  path: `/movies/${slug}`,
  meta: 'Feature · 2027',
  logline: `${title} logline`,
  production_stage: 'in_production',
  is_now_showing: false,
  backdrop: { src: `/${slug}.svg`, alt: '', width: 2100, height: 900 },
  ...extra,
})

const SLIDES = [slide('alpha', 'Alpha'), slide('beta', 'Beta'), slide('gamma', 'Gamma')]

function renderReel(slides = SLIDES) {
  return render(
    <MemoryRouter>
      <HeroCarousel slides={slides} />
    </MemoryRouter>,
  )
}

/**
 * Inactive slides stay mounted but are aria-hidden, and Testing Library's
 * role queries skip aria-hidden subtrees — so "the only h1 on the page" is
 * exactly "the slide a reader is currently being shown".
 */
const showing = () => screen.getByRole('heading', { level: 1 }).textContent

describe('HeroCarousel', () => {
  it('opens on the first slide', () => {
    renderReel()

    expect(showing()).toBe('Alpha')
  })

  it('keeps every slide mounted so the crossfade has something to fade to', () => {
    const { container } = renderReel()

    expect(container.querySelectorAll('[aria-roledescription="slide"]')).toHaveLength(3)
    expect(container.querySelectorAll('[aria-hidden="true"][aria-roledescription="slide"]'))
      .toHaveLength(2)
  })

  it('advances and wraps past the last slide', async () => {
    const user = userEvent.setup()
    renderReel()

    const next = screen.getByRole('button', { name: 'Next film' })
    await user.click(next)
    expect(showing()).toBe('Beta')

    await user.click(next)
    expect(showing()).toBe('Gamma')

    // The modulo, not a clamp: the reel is a loop.
    await user.click(next)
    expect(showing()).toBe('Alpha')
  })

  it('wraps backwards from the first slide to the last', async () => {
    const user = userEvent.setup()
    renderReel()

    await user.click(screen.getByRole('button', { name: 'Previous film' }))

    expect(showing()).toBe('Gamma')
  })

  it('jumps straight to a slide from its progress bar', async () => {
    const user = userEvent.setup()
    renderReel()

    await user.click(screen.getByRole('button', { name: 'Show Gamma' }))

    expect(showing()).toBe('Gamma')
    expect(screen.getByRole('button', { name: 'Show Gamma' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  it('moves on the arrow keys', async () => {
    const user = userEvent.setup()
    renderReel()

    await user.click(screen.getByRole('button', { name: 'Show Beta' }))
    await user.keyboard('{ArrowRight}')
    expect(showing()).toBe('Gamma')

    await user.keyboard('{ArrowLeft}')
    expect(showing()).toBe('Beta')
  })

  it('renders the eyebrow as "Now showing" only for a film that is', () => {
    renderReel([
      slide('delta', 'Delta', { production_stage: 'completed', is_now_showing: true }),
    ])

    expect(screen.getByText('Now showing')).toBeInTheDocument()
  })

  it('hides the controls when there is only one slide', () => {
    renderReel([SLIDES[0]])

    expect(screen.queryByRole('button', { name: 'Next film' })).not.toBeInTheDocument()
  })

  it('gives the page exactly one h1, on the slide being shown', () => {
    renderReel()

    // Without this the landing page ships h2-first: the only h1 used to live
    // in the loading placeholder, which unmounts as soon as the data lands.
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Alpha')
  })

  it('renders nothing rather than an empty frame when no film is flagged', () => {
    const { container } = renderReel([])

    expect(container).toBeEmptyDOMElement()
  })
})
