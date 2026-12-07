import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import TeamIndex from '@/pages/TeamIndex'

/**
 * The rule under test is the one that keeps a click from landing nowhere:
 * a person is a link exactly when they have a profile to read.
 */

const PAGE = {
  path: '/about/team',
  title: 'The Team',
  intro: 'Directors, producers and crew.',
  body: '',
}

const PEOPLE = [
  {
    slug: 'asha-rai',
    path: '/about/team/asha-rai',
    name: 'Asha Rai',
    role: 'Director',
    department: 'directing',
    department_label: 'Directing',
    photo: { src: '/placeholder-poster.svg', alt: 'Asha Rai' },
    has_profile: true,
  },
  {
    slug: 'ravi-shrestha',
    path: '/about/team/ravi-shrestha',
    name: 'Ravi Shrestha',
    role: 'Director of Photography',
    department: 'camera',
    department_label: 'Camera',
    photo: null,
    has_profile: true,
  },
  {
    slug: 'sunil-maharjan',
    path: '/about/team/sunil-maharjan',
    name: 'Sunil Maharjan',
    role: 'Gaffer',
    department: 'camera',
    department_label: 'Camera',
    photo: null,
    has_profile: false,
  },
]

function renderTeam({ page = PAGE, people = PEOPLE } = {}) {
  vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
    const body = String(url).includes('/people/') ? people : page
    return Promise.resolve({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => body,
      text: async () => JSON.stringify(body),
    })
  })

  return render(
    <MemoryRouter initialEntries={['/about/team']}>
      <Routes>
        <Route path="/about/team" element={<TeamIndex />} />
      </Routes>
    </MemoryRouter>,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('TeamIndex', () => {
  it('takes its heading and intro from the page row, not the roster', async () => {
    renderTeam()

    expect(await screen.findByRole('heading', { name: 'The Team' })).toBeInTheDocument()
    expect(screen.getByText('Directors, producers and crew.')).toBeInTheDocument()
  })

  it('groups people under their department', async () => {
    renderTeam()
    await screen.findByRole('heading', { name: 'The Team' })

    const groups = screen
      .getAllByRole('heading', { level: 2 })
      .map((n) => n.textContent)

    expect(groups).toEqual(['Directing', 'Camera'])
  })

  it('links a person with a profile and does not link one without', async () => {
    renderTeam()
    await screen.findByRole('heading', { name: 'The Team' })

    expect(screen.getByRole('link', { name: /Asha Rai/ })).toHaveAttribute(
      'href',
      '/about/team/asha-rai',
    )
    // Present in the grid, but nothing to click into.
    expect(screen.getByText('Sunil Maharjan')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Sunil Maharjan/ })).toBeNull()
  })

  it('falls back to initials when a person has no portrait', async () => {
    renderTeam()
    await screen.findByRole('heading', { name: 'The Team' })

    // A broken frame or a stock silhouette would read as a person nobody
    // bothered to photograph.
    expect(screen.getByText('RS')).toBeInTheDocument()
    expect(screen.getByAltText('Asha Rai')).toBeInTheDocument()
  })

  it('says so plainly when the roster is empty', async () => {
    renderTeam({ people: [] })

    expect(await screen.findByText('Nobody here yet.')).toBeInTheDocument()
  })
})
