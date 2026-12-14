import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import ContactIndex from '@/pages/ContactIndex'

const PAGE = {
  path: '/contact',
  title: 'Contact',
  intro: 'Get in touch with the right desk.',
  body: '',
}

const DESKS = {
  submission_token: 'tok',
  desks: [
    { id: 'enquiry', title: 'New Projects', description: 'Briefs, budgets and bookings', body: '', is_form: true },
    { id: 'press', title: 'Press Desk', description: 'Interviews and screeners', body: '', is_form: true },
    { id: 'visit', title: 'Visit the Studio', description: 'Kathmandu, Nepal', body: 'Visits are by appointment.', is_form: false },
  ],
}

const STUDIO = {
  name: 'Cryptid Films',
  address: ['Chauni-13', 'Kathmandu, Nepal'],
  email: 'prabinrawat@gmail.com',
  phone: '+977 9851200506',
  latitude: null,
  longitude: null,
  map_zoom: 15,
  has_map: false,
  opening_hours: [],
  directions: '',
  directions_url: null,
}

function renderHub({ page = PAGE, desks = DESKS, studio = STUDIO } = {}) {
  vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
    const u = String(url)
    const body = u.includes('/contact/desks/') ? desks : u.includes('/studio/') ? studio : page
    return Promise.resolve({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => body,
      text: async () => JSON.stringify(body),
    })
  })

  return render(
    <MemoryRouter initialEntries={['/contact']}>
      <Routes>
        <Route path="/contact" element={<ContactIndex />} />
      </Routes>
    </MemoryRouter>,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ContactIndex', () => {
  it('lists every desk the API returns', async () => {
    renderHub()
    await screen.findByRole('heading', { name: 'Contact' })

    const grid = screen.getByTestId('desk-grid')
    expect(within(grid).getAllByRole('link')).toHaveLength(3)
    for (const title of ['New Projects', 'Press Desk', 'Visit the Studio']) {
      expect(within(grid).getByRole('heading', { name: title })).toBeInTheDocument()
    }
  })

  it('points every desk at a route that exists, form or not', async () => {
    // Deliberately NOT branched on is_form: an informational desk still needs
    // somewhere to go, and all four /contact/<id> routes are declared.
    renderHub()
    await screen.findByRole('heading', { name: 'Contact' })

    const grid = screen.getByTestId('desk-grid')
    const hrefs = within(grid)
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'))

    expect(hrefs).toEqual(['/contact/enquiry', '/contact/press', '/contact/visit'])
  })

  it('shows a desk body only when there is one', async () => {
    renderHub()
    await screen.findByRole('heading', { name: 'Contact' })

    expect(screen.getByText('Visits are by appointment.')).toBeInTheDocument()
    // The two empty bodies render nothing rather than an empty paragraph.
    expect(screen.getByTestId('desk-grid').querySelectorAll('p')).toHaveLength(3 + 1)
  })

  it('offers the studio details directly as well', async () => {
    renderHub()
    await screen.findByRole('heading', { name: 'Contact' })

    expect(screen.getByRole('link', { name: 'prabinrawat@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:prabinrawat@gmail.com',
    )
    expect(screen.getByRole('link', { name: '+977 9851200506' })).toHaveAttribute(
      'href',
      'tel:+9779851200506',
    )
    expect(screen.getByText('Chauni-13')).toBeInTheDocument()
  })

  it('has no script submissions desk', async () => {
    // Removed at the client's request. The hub renders whatever the API
    // returns, so this passes by the desk being gone from the data.
    renderHub()
    await screen.findByRole('heading', { name: 'Contact' })

    expect(screen.queryByText('Script Submissions')).toBeNull()
    expect(
      screen.queryByRole('link', { name: /Script Submissions/ }),
    ).toBeNull()
  })

  it('renders nothing extra when the API returns no desks', async () => {
    renderHub({ desks: { submission_token: 'tok', desks: [] } })
    await screen.findByRole('heading', { name: 'Contact' })

    expect(screen.queryByTestId('desk-grid')).toBeNull()
  })
})
