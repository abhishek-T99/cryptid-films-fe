import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import PersonDetail from '@/pages/PersonDetail'

const FULL = {
  slug: 'asha-rai',
  path: '/about/team/asha-rai',
  name: 'Asha Rai',
  role: 'Director',
  department: 'directing',
  department_label: 'Directing',
  photo: { src: '/placeholder-poster.svg', alt: 'Asha Rai' },
  has_profile: true,
  bio: 'Asha founded Cryptid Films in 2014.',
  achievements: [
    {
      body: 'Nepal National Film Awards',
      award: 'Best Director',
      category: '',
      year: 2026,
      outcome: 'won',
      outcome_label: 'Won',
    },
  ],
  filmography: [
    {
      title: 'The Hollow Season',
      path: '/movies/the-hollow-season',
      role: 'Director, Screenplay',
      year: '2027',
    },
  ],
}

const SPARSE = {
  ...FULL,
  slug: 'prakash-joshi',
  path: '/about/team/prakash-joshi',
  name: 'Prakash Joshi',
  role: 'Editor',
  department_label: 'Editorial',
  photo: null,
  bio: 'Cut his first feature above a print shop.',
  achievements: [],
  filmography: [],
}

function renderPerson(person) {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => person,
    text: async () => JSON.stringify(person),
  })

  return render(
    <MemoryRouter initialEntries={[person.path]}>
      <Routes>
        <Route path="/about/team/:slug" element={<PersonDetail />} />
      </Routes>
    </MemoryRouter>,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('PersonDetail', () => {
  it('renders the profile, achievements and filmography', async () => {
    renderPerson(FULL)

    expect(await screen.findByRole('heading', { name: 'Asha Rai' })).toBeInTheDocument()
    expect(screen.getByText('Director')).toBeInTheDocument()
    expect(screen.getByText('Asha founded Cryptid Films in 2014.')).toBeInTheDocument()

    for (const heading of ['Achievements', 'Films']) {
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
    }
    expect(screen.getByText('Best Director')).toBeInTheDocument()
  })

  it('links each film in the filmography back to the catalogue', async () => {
    renderPerson(FULL)
    await screen.findByRole('heading', { name: 'Asha Rai' })

    expect(screen.getByRole('link', { name: /The Hollow Season/ })).toHaveAttribute(
      'href',
      '/movies/the-hollow-season',
    )
    // Two jobs on one film read as one row, not two films.
    expect(screen.getByText('Director, Screenplay')).toBeInTheDocument()
  })

  it('omits the heading of every section the person has nothing for', async () => {
    renderPerson(SPARSE)
    await screen.findByRole('heading', { name: 'Prakash Joshi' })

    expect(screen.queryByRole('heading', { name: 'Achievements' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Films' })).toBeNull()
    // The bio still renders — that is the thing that earned them the page.
    expect(
      screen.getByText('Cut his first feature above a print shop.'),
    ).toBeInTheDocument()
  })

  it('offers a way back to the roster', async () => {
    renderPerson(FULL)
    await screen.findByRole('heading', { name: 'Asha Rai' })

    expect(screen.getByRole('link', { name: /The team/ })).toHaveAttribute(
      'href',
      '/about/team',
    )
  })
})
