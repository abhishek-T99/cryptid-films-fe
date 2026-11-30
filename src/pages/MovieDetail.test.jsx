import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import MovieDetail from '@/pages/MovieDetail'

/**
 * The first tests this page has had. The README has long admitted the route
 * components are uncovered; the detail page is now the one with the most to
 * get wrong, because every section of it is conditional.
 *
 * The rule under test is the one the brief asked for: a field nobody filled
 * in does not appear. Not "appears empty" — does not appear.
 */

const FULL = {
  slug: 'the-hollow-season',
  path: '/movies/the-hollow-season',
  title: 'The Hollow Season',
  meta: 'Feature · Winter 2027',
  format: 'feature',
  production_stage: 'in_production',
  format_label: 'Feature',
  stage_label: 'In production',
  logline: 'A surveyor returns to the valley that swallowed her father.',
  synopsis: 'Two winters after the survey went quiet, Pema walks back in.',
  poster: { src: '/placeholder-poster.svg', alt: '' },
  technical: [
    { label: 'Runtime', value: '108 min' },
    { label: 'Aspect ratio', value: '2.39:1' },
  ],
  credits: [
    {
      department: 'directing',
      label: 'Directing',
      entries: [{ role: 'Director', name: 'Asha Rai' }],
    },
    {
      department: 'camera',
      label: 'Camera',
      entries: [{ role: 'Director of Photography', name: 'Ravi Shrestha' }],
    },
  ],
  accolades: [
    {
      body: 'Kathmandu International Mountain Film Festival',
      award: 'Best Feature',
      category: '',
      year: 2027,
      outcome: 'won',
      outcome_label: 'Won',
    },
  ],
  trailers: [
    {
      kind: 'trailer',
      kind_label: 'Trailer',
      title: 'Official Trailer',
      provider: 'youtube',
      embed_url: 'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ',
    },
  ],
  // Clips are IMAGES uploaded in the CMS. `stills` is the API key; "clip" is
  // the word the page and the CMS print.
  stills: [
    {
      image: { src: '/backdrop-ridge.svg', alt: 'The survey camp', width: 2100, height: 900 },
      caption: 'The survey camp, first light',
    },
    {
      image: { src: '/backdrop-coast.svg', alt: '', width: 2100, height: 900 },
      caption: 'Crossing the inlet',
    },
  ],
}

const BARE = {
  slug: 'nine-bends',
  path: '/movies/nine-bends',
  title: 'Nine Bends',
  meta: 'Short',
  format: 'short',
  production_stage: 'development',
  format_label: 'Short',
  stage_label: 'Development',
  logline: '',
  synopsis: '',
  poster: null,
  technical: [],
  credits: [],
  accolades: [],
  trailers: [],
  stills: [],
}

function renderFilm(film) {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => film,
    text: async () => JSON.stringify(film),
  })

  return render(
    <MemoryRouter initialEntries={[`/movies/${film.slug}`]}>
      <Routes>
        <Route path="/movies/:slug" element={<MovieDetail />} />
      </Routes>
    </MemoryRouter>,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('MovieDetail', () => {
  it('renders every section a fully-filled film has', async () => {
    renderFilm(FULL)

    expect(await screen.findByRole('heading', { name: 'The Hollow Season' })).toBeInTheDocument()

    for (const heading of ['Synopsis', 'Accolades', 'Credits', 'Clips', 'Trailer']) {
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
    }

    expect(screen.getByText('Asha Rai')).toBeInTheDocument()
    expect(screen.getByText('Best Feature')).toBeInTheDocument()
  })

  it('omits the heading of every section the film has nothing for', async () => {
    renderFilm(BARE)

    expect(await screen.findByRole('heading', { name: 'Nine Bends' })).toBeInTheDocument()

    for (const heading of ['Synopsis', 'Accolades', 'Credits', 'Clips', 'Trailer', 'Trailers']) {
      expect(screen.queryByRole('heading', { name: heading })).toBeNull()
    }
  })

  it('stacks format, stage and the technical specs in one vertical list', async () => {
    renderFilm(FULL)
    await screen.findByRole('heading', { name: 'The Hollow Season' })

    // The brief asked for these vertically rather than in the old 3-up row,
    // and for the specs to join them rather than start a second list.
    for (const label of ['Format', 'Stage', 'Runtime', 'Aspect ratio']) {
      expect(screen.getByText(label)).toBeInTheDocument()
    }
    expect(screen.getByText('108 min')).toBeInTheDocument()
    expect(screen.getByText('2.39:1')).toBeInTheDocument()
  })

  it('still shows format and stage when a film has no technical specs', async () => {
    renderFilm(BARE)
    await screen.findByRole('heading', { name: 'Nine Bends' })

    expect(screen.getByText('Format')).toBeInTheDocument()
    // The human label, never the raw enum.
    expect(screen.getByText('Development')).toBeInTheDocument()
    expect(screen.queryByText('in_production')).toBeNull()
    expect(screen.queryByText('Runtime')).toBeNull()
  })

  it('frames only the backend-built embed URL', async () => {
    renderFilm(FULL)
    await screen.findByRole('heading', { name: 'The Hollow Season' })

    const frame = screen.getByTitle('Official Trailer')

    // If this ever reads a raw editor-supplied URL, the page has become an
    // embedding vector for whatever origin was pasted into the CMS.
    expect(frame.getAttribute('src')).toBe(
      'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ',
    )
    expect(frame.getAttribute('loading')).toBe('lazy')
  })

  it('groups credits by department, in the order the API sent them', async () => {
    renderFilm(FULL)
    await screen.findByRole('heading', { name: 'The Hollow Season' })

    const groups = screen
      .getAllByRole('heading', { level: 3 })
      .map((node) => node.textContent)

    expect(groups).toEqual(['Directing', 'Camera'])
  })
  it('puts the clips rail above the trailer and scrolls it', async () => {
    renderFilm(FULL)
    await screen.findByRole('heading', { name: 'The Hollow Season' })

    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((n) => n.textContent)

    // "More of the film" before "the pitch" — the order the brief asked for.
    expect(headings.indexOf('Clips')).toBeLessThan(headings.indexOf('Trailer'))

    const track = screen.getByTestId('clip-track')
    expect(track.className).toContain('overflow-x-auto')
    expect(track.className).toContain('snap-x')
    expect(track.children).toHaveLength(2)
  })

  it('renders clips as uploaded images, not embeds', async () => {
    renderFilm(FULL)
    await screen.findByRole('heading', { name: 'The Hollow Season' })

    const track = screen.getByTestId('clip-track')
    const images = track.querySelectorAll('img')

    expect(images).toHaveLength(2)
    expect(images[0].getAttribute('src')).toBe('/backdrop-ridge.svg')
    // The rail must not quietly go back to iframes.
    expect(track.querySelectorAll('iframe')).toHaveLength(0)
    expect(screen.getByText('The survey camp, first light')).toBeInTheDocument()
  })

  it('carries the uploaded alt text, and an empty one when there is none', async () => {
    renderFilm(FULL)
    await screen.findByRole('heading', { name: 'The Hollow Season' })

    const images = screen.getByTestId('clip-track').querySelectorAll('img')

    expect(images[0].getAttribute('alt')).toBe('The survey camp')
    // Empty, not the caption repeated — a screen reader has just read it.
    expect(images[1].getAttribute('alt')).toBe('')
  })

  it('loads the first clip eagerly and defers the rest', async () => {
    renderFilm(FULL)
    await screen.findByRole('heading', { name: 'The Hollow Season' })

    const images = screen.getByTestId('clip-track').querySelectorAll('img')

    expect(images[0].getAttribute('loading')).toBe('eager')
    expect(images[1].getAttribute('loading')).toBe('lazy')
  })

  it('renders no clips rail at all when the film has none', async () => {
    renderFilm(BARE)
    await screen.findByRole('heading', { name: 'Nine Bends' })

    expect(screen.queryByTestId('clip-track')).toBeNull()
  })
})
