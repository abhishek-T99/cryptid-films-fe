import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import StudioMap from '@/components/StudioMap'
import { api } from '@/lib/api'

/**
 * Visit the Studio.
 *
 * Two requests, like the team page: the heading and intro come from the Page
 * row at /contact/visit, the address and coordinates from /api/studio/.
 *
 * The location is NOT fetched from /api/footer/ even though that payload
 * already carries the address. The footer is pinned by a deep-equality
 * contract, so adding coordinates to it would fail the gate on every page of
 * the site — /api/studio/ exists so this one page can have what it needs
 * without touching that.
 *
 * Every block renders nothing when its data is absent. Opening hours and
 * directions ship empty on purpose: they are facts about a real business, so
 * they stay blank until somebody who knows them fills them in.
 */

const SECTION = 'mt-12 border-t border-white/[0.07] pt-9'
const SECTION_TITLE =
  'text-[0.7rem] font-semibold tracking-[0.2em] text-dim uppercase'

function Detail({ title, children }) {
  return (
    <div>
      <h2 className={SECTION_TITLE}>{title}</h2>
      <div className="mt-3 text-[0.95rem] leading-[1.7] text-muted">{children}</div>
    </div>
  )
}

export default function VisitStudio() {
  const [state, setState] = useState({ status: 'loading', page: null, studio: null })

  useEffect(() => {
    const controller = new AbortController()

    Promise.all([
      api.get('/pages/?path=/contact/visit', { signal: controller.signal }),
      api.get('/studio/', { signal: controller.signal }),
    ])
      .then(([page, studio]) => setState({ status: 'ready', page, studio }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState({ status: 'error', page: null, studio: null })
      })

    return () => controller.abort()
  }, [])

  const { page, studio } = state

  return (
    <main
      id="main"
      className="mx-auto min-h-svh max-w-[1440px] px-4 pt-36 pb-24 sm:px-6 lg:px-10"
    >
      {state.status === 'loading' && (
        <p className="text-[0.78rem] tracking-[0.18em] text-dim uppercase">
          Loading&hellip;
        </p>
      )}

      {state.status === 'error' && (
        <p className="text-[0.9rem] text-error">
          This page could not be loaded. Please try again.
        </p>
      )}

      {state.status === 'ready' && (
        <>
          <h1 className="text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.035em]">
            {page?.title ?? 'Visit the Studio'}
          </h1>

          {page?.intro && (
            <p className="mt-6 max-w-[52ch] text-[clamp(1rem,1.5vw,1.15rem)] leading-[1.65] text-muted">
              {page.intro}
            </p>
          )}

          {/* Without a map there is no second column to fill, so the details
              take the full width rather than leaving a dead half-page. */}
          <div
            className={
              studio.has_map
                ? 'mt-12 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]'
                : 'mt-12 grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-3'
            }
          >
            <div
              className={
                studio.has_map
                  ? 'flex flex-col gap-9'
                  : 'contents'
              }
            >
              <Detail title="Address">
                <address className="not-italic">
                  {studio.address.map((line) => (
                    <span key={line} className="block text-ink">
                      {line}
                    </span>
                  ))}
                </address>
                {studio.directions_url && (
                  <a
                    href={studio.directions_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-3 inline-block text-[0.78rem] tracking-[0.08em] text-accent uppercase no-underline"
                  >
                    Open in maps &rarr;
                  </a>
                )}
              </Detail>

              <Detail title="Get in touch">
                <a
                  href={`mailto:${studio.email}`}
                  className="block text-ink no-underline transition-colors duration-200 ease-smooth hover:text-accent"
                >
                  {studio.email}
                </a>
                <a
                  // Strip spaces for the dial string, keep them for reading.
                  href={`tel:${studio.phone.replace(/\s+/g, '')}`}
                  className="mt-1 block text-ink no-underline transition-colors duration-200 ease-smooth hover:text-accent"
                >
                  {studio.phone}
                </a>
              </Detail>

              {studio.opening_hours.length > 0 && (
                <Detail title="Opening hours">
                  <ul className="m-0 list-none p-0">
                    {studio.opening_hours.map((line) => (
                      <li key={line} className="text-ink">
                        {line}
                      </li>
                    ))}
                  </ul>
                </Detail>
              )}

              {studio.directions && (
                <Detail title="Getting there">
                  <p className="whitespace-pre-wrap">{studio.directions}</p>
                </Detail>
              )}
            </div>

            <StudioMap
              latitude={studio.latitude}
              longitude={studio.longitude}
              zoom={studio.map_zoom}
              label={studio.name}
            />
          </div>

          {page?.body && (
            <section className={SECTION}>
              <p className="max-w-[72ch] text-[0.95rem] leading-[1.8] whitespace-pre-wrap text-muted">
                {page.body}
              </p>
            </section>
          )}

          <Link
            to="/contact"
            className="mt-12 inline-block text-[0.78rem] tracking-[0.08em] text-accent uppercase no-underline"
          >
            &larr; Contact
          </Link>
        </>
      )}
    </main>
  )
}
