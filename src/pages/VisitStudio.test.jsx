import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import VisitStudio from '@/pages/VisitStudio'

/**
 * jsdom has no layout engine, so Leaflet cannot really draw here. The map is
 * stubbed and the test asserts the two things that are actually decidable in
 * jsdom: that the map container appears only when coordinates exist, and
 * that every other block follows the same blank-section rule as the rest of
 * the site.
 */
vi.mock('@/components/StudioMap', () => ({
  default: ({ latitude, longitude }) =>
    latitude == null || longitude == null ? null : (
      <div data-testid="studio-map" data-lat={String(latitude)} data-lng={String(longitude)} />
    ),
}))

const PAGE = {
  path: '/contact/visit',
  title: 'Visit the Studio',
  intro: 'Kathmandu, Nepal.',
  body: '',
}

const STUDIO = {
  name: 'Cryptid Films',
  address: ['Chauni-13', 'Kathmandu, Nepal'],
  email: 'prabinrawat@gmail.com',
  phone: '+977 9851200506',
  latitude: '27.713900',
  longitude: '85.294400',
  map_zoom: 15,
  has_map: true,
  opening_hours: [],
  directions: '',
  directions_url:
    'https://www.openstreetmap.org/?mlat=27.713900&mlon=85.294400#map=15/27.713900/85.294400',
}

function renderVisit({ page = PAGE, studio = STUDIO } = {}) {
  vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
    const body = String(url).includes('/studio/') ? studio : page
    return Promise.resolve({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => body,
      text: async () => JSON.stringify(body),
    })
  })

  return render(
    <MemoryRouter initialEntries={['/contact/visit']}>
      <Routes>
        <Route path="/contact/visit" element={<VisitStudio />} />
      </Routes>
    </MemoryRouter>,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('VisitStudio', () => {
  it('shows the real address, email and phone', async () => {
    renderVisit()

    expect(await screen.findByRole('heading', { name: 'Visit the Studio' })).toBeInTheDocument()
    expect(screen.getByText('Chauni-13')).toBeInTheDocument()
    expect(screen.getByText('Kathmandu, Nepal')).toBeInTheDocument()
    expect(screen.getByText('prabinrawat@gmail.com')).toBeInTheDocument()
    expect(screen.getByText('+977 9851200506')).toBeInTheDocument()
  })

  it('makes the phone dialable and the email clickable', async () => {
    renderVisit()
    await screen.findByRole('heading', { name: 'Visit the Studio' })

    // Spaces stripped for the dial string, kept for reading.
    expect(screen.getByRole('link', { name: '+977 9851200506' })).toHaveAttribute(
      'href',
      'tel:+9779851200506',
    )
    expect(screen.getByRole('link', { name: 'prabinrawat@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:prabinrawat@gmail.com',
    )
  })

  it('renders the map when there are coordinates', async () => {
    renderVisit()
    await screen.findByRole('heading', { name: 'Visit the Studio' })

    const map = screen.getByTestId('studio-map')
    expect(map).toHaveAttribute('data-lat', '27.713900')
    expect(map).toHaveAttribute('data-lng', '85.294400')
  })

  it('renders no map at all when coordinates are missing', async () => {
    // A pin in the wrong place is worse than no map.
    renderVisit({
      studio: { ...STUDIO, latitude: null, longitude: null, has_map: false, directions_url: null },
    })
    await screen.findByRole('heading', { name: 'Visit the Studio' })

    expect(screen.queryByTestId('studio-map')).toBeNull()
    expect(screen.queryByRole('link', { name: /Open in maps/ })).toBeNull()
  })

  it('omits opening hours and directions until someone fills them in', async () => {
    renderVisit()
    await screen.findByRole('heading', { name: 'Visit the Studio' })

    expect(screen.queryByRole('heading', { name: 'Opening hours' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Getting there' })).toBeNull()
    // The blocks that do have data are still there.
    expect(screen.getByRole('heading', { name: 'Address' })).toBeInTheDocument()
  })

  it('shows those sections once the data exists', async () => {
    renderVisit({
      studio: {
        ...STUDIO,
        opening_hours: ['Sunday to Friday, 10:00-18:00', 'Saturday, closed'],
        directions: 'Five minutes from the National Museum.',
      },
    })
    await screen.findByRole('heading', { name: 'Visit the Studio' })

    expect(screen.getByRole('heading', { name: 'Opening hours' })).toBeInTheDocument()
    expect(screen.getByText('Saturday, closed')).toBeInTheDocument()
    expect(screen.getByText('Five minutes from the National Museum.')).toBeInTheDocument()
  })
})
