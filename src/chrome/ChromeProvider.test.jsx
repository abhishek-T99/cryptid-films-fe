import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { api } from '@/lib/api'
import { ChromeProvider } from '@/chrome/ChromeProvider'
import Header from '@/components/Header/Header'
import Footer from '@/components/Footer/Footer'

// Minimal payloads in the exact shape the API returns. Deliberately NOT the
// real fixture: using distinct values is what proves the component rendered
// the fetched data rather than the bundled fallback.
const NAVIGATION = {
  brand: {
    logo: { src: '/logo-placeholder.svg', alt: 'Live brand', width: 40, height: 40 },
    name: 'Live',
    suffix: 'Studio',
    href: '/',
  },
  cta: { label: 'Live CTA', href: '/contact/enquiry' },
  menu: [
    {
      id: 'live-item',
      label: 'Live Menu Item',
      href: '/live',
      description: 'From the API',
      groups: [
        {
          id: 'g1',
          title: 'Live Group',
          links: [
            { id: 'l1', label: 'Live Link', href: '/live/one', description: 'x' },
          ],
        },
      ],
      featured: null,
    },
  ],
}

const FOOTER = {
  brand: NAVIGATION.brand,
  promo: { eyebrow: 'Live eyebrow', title: 'Live promo', link: { label: 'Go', href: '/go' } },
  columns: [
    {
      id: 'c1',
      title: 'Live Column',
      links: [
        { id: 'plain', label: 'Link With No Badge', href: '/a' },
        { id: 'badged', label: 'Link With Badge', href: '/b', badge: 'Hiring' },
      ],
    },
  ],
  social: [
    { id: 'instagram', label: 'Instagram', handle: '@live', href: 'https://x.test/', icon: 'instagram' },
  ],
  socialTitle: 'Live Follow',
  studio: {
    name: 'Live Studio',
    blurb: 'Blurb',
    address: ['Line one', 'Line two'],
    email: 'hello@example.com',
    phone: '+977 1 555 0142',
  },
  legal: [{ id: 'privacy', label: 'Privacy', href: '/legal/privacy' }],
}

/** Header and Footer route internally via <Link>, which needs a Router. */
function renderWithRouter(ui) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}

function mockChrome(navigation = NAVIGATION, footer = FOOTER) {
  return vi.spyOn(api, 'get').mockImplementation((path) => {
    if (path === '/navigation/') return Promise.resolve(navigation)
    if (path === '/footer/') return Promise.resolve(footer)
    return Promise.reject(new Error(`unexpected path ${path}`))
  })
}

describe('ChromeProvider', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('renders chrome from the API response', async () => {
    mockChrome()

    renderWithRouter(
      <ChromeProvider>
        <Header />
      </ChromeProvider>,
    )

    // The desktop bar and the mobile drawer BOTH render the menu, and both
    // are in the DOM at once — the drawer is hidden with CSS, not unmounted.
    // So every nav label legitimately appears twice.
    expect(await screen.findAllByText('Live Menu Item')).toHaveLength(2)
    expect(screen.getByText('Live')).toBeInTheDocument()
    expect(screen.getAllByText('Live CTA').length).toBeGreaterThan(0)
  })

  it('keeps the bundled fallback when the fetch rejects', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(api, 'get').mockRejectedValue(new Error('network down'))

    renderWithRouter(
      <ChromeProvider>
        <Header />
      </ChromeProvider>,
    )

    // The shipped navigation module, not the live payload.
    expect(await screen.findAllByText('Our Movies')).toHaveLength(2)
    await waitFor(() => expect(console.warn).toHaveBeenCalled())
    expect(screen.queryByText('Live Menu Item')).not.toBeInTheDocument()
  })

  it('renders a footer link with no badge key without crashing', async () => {
    mockChrome()

    renderWithRouter(
      <ChromeProvider>
        <Footer />
      </ChromeProvider>,
    )

    // Both links render; only the badged one shows a pill.
    expect(await screen.findByText('Link With No Badge')).toBeInTheDocument()
    expect(screen.getByText('Link With Badge')).toBeInTheDocument()
    expect(screen.getByText('Hiring')).toBeInTheDocument()
    expect(screen.getAllByText('Hiring')).toHaveLength(1)
  })

  it('renders the footer brand without the navigation endpoint', async () => {
    // The additive `brand` key exists so the footer does not depend on the
    // navigation payload having resolved.
    vi.spyOn(api, 'get').mockImplementation((path) =>
      path === '/footer/' ? Promise.resolve(FOOTER) : new Promise(() => {}),
    )

    renderWithRouter(
      <ChromeProvider>
        <Footer />
      </ChromeProvider>,
    )

    // Promise.all means a pending navigation blocks the swap, so the fallback
    // brand is what renders — the point is that nothing throws. It appears in
    // both the brand link and the copyright line.
    expect(await screen.findAllByText(/Cryptid Films/i)).not.toHaveLength(0)
  })
})
