import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import FilmRail from '@/components/home/FilmRail'

const film = (slug, title, extra = {}) => ({
  slug,
  title,
  path: `/movies/${slug}`,
  meta: 'Feature · 2025',
  logline: `${title} logline`,
  is_now_showing: false,
  poster: { src: `/${slug}.svg`, alt: '', width: 320, height: 200 },
  ...extra,
})

const rail = (extra = {}) => ({
  id: 'now-showing',
  title: 'Now showing',
  subtitle: 'In cinemas and streaming',
  href: '/movies/now-showing',
  films: [film('alpha', 'Alpha'), film('beta', 'Beta', { is_now_showing: true })],
  ...extra,
})

function renderRail(data = rail()) {
  return render(
    <MemoryRouter>
      <FilmRail rail={data} />
    </MemoryRouter>,
  )
}

describe('FilmRail', () => {
  it('renders the row heading and a card per film', () => {
    renderRail()

    expect(screen.getByRole('heading', { name: 'Now showing' })).toBeInTheDocument()
    expect(screen.getByText('In cinemas and streaming')).toBeInTheDocument()
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
  })

  it('links each card to that film', () => {
    renderRail()

    expect(screen.getByText('Alpha').closest('a')).toHaveAttribute('href', '/movies/alpha')
  })

  it('badges only the films that are actually showing', () => {
    renderRail()

    // The row is titled "Now showing", so the badge must come from the film's
    // own flag rather than from which row it landed in.
    expect(screen.getAllByText('Now showing')).toHaveLength(2) // heading + one badge
  })

  it('offers a way to see the rest', () => {
    renderRail()

    const seeAll = screen.getAllByRole('link', { name: /see all/i })
    expect(seeAll.length).toBeGreaterThan(0)
    for (const link of seeAll) {
      expect(link).toHaveAttribute('href', '/movies/now-showing')
    }
  })

  it('drops the see-all affordance when the row has nowhere to go', () => {
    renderRail(rail({ href: '' }))

    expect(screen.queryByText(/see all/i)).not.toBeInTheDocument()
  })

  it('renders nothing when the source resolves to no films', () => {
    // A seasonal row whose films all went unpublished must disappear, not
    // leave a titled empty strip on the homepage.
    const { container } = renderRail(rail({ films: [] }))

    expect(container).toBeEmptyDOMElement()
  })

  it('hides the arrows while there is nothing to scroll to', () => {
    // jsdom lays nothing out, so the track never overflows — which is the
    // same condition as a short row in a wide browser.
    renderRail()

    expect(screen.queryByRole('button', { name: /scroll/i })).not.toBeInTheDocument()
  })
})
