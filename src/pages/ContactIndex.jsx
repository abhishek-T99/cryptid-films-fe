import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { api } from '@/lib/api'

/**
 * The contact hub.
 *
 * The page said "Get in touch with the right desk" and then listed no desks,
 * because it rendered through PageView and its body is empty. The four desks
 * already exist in the API; this page shows them.
 *
 * Three requests in parallel: the Page row (so the heading stays
 * CMS-editable), the desks, and the studio block for the direct-contact
 * strip. Nothing here is invented — no response times, no office hours, no
 * FAQ. Four real desks and the real contact details are enough.
 *
 * Every desk links to /contact/<id>, which always exists: enquiry and press
 * render the form, submissions renders its page, visit renders the map page.
 * The link is NOT branched on `is_form`, so a desk that stops accepting
 * messages still has somewhere to go.
 */

function DeskCard({ desk }) {
  return (
    <Link
      to={`/contact/${desk.id}`}
      className="group flex flex-col rounded-[0.9rem] border border-white/[0.07] bg-surface p-7 no-underline transition-colors duration-200 ease-smooth hover:border-accent/40"
    >
      <h2 className="text-[1.05rem] font-semibold tracking-[-0.01em] text-ink">
        {desk.title}
      </h2>

      <p className="mt-2 text-[0.85rem] leading-[1.6] text-muted">
        {desk.description}
      </p>

      {/* Only when there is something to say. */}
      {desk.body && (
        <p className="mt-4 text-[0.82rem] leading-[1.7] whitespace-pre-wrap text-dim">
          {desk.body}
        </p>
      )}

      {/* mt-auto, not a fixed margin: the cards are equal height but their
          bodies are not, and a fixed margin leaves the calls to action
          at four different heights. */}
      <span className="mt-auto pt-6 text-[0.72rem] tracking-[0.14em] text-accent uppercase">
        {desk.is_form ? 'Send a message' : 'Read more'} &rarr;
      </span>
    </Link>
  )
}

export default function ContactIndex() {
  const [state, setState] = useState({
    status: 'loading',
    page: null,
    desks: [],
    studio: null,
  })

  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }

    Promise.all([
      api.get('/pages/?path=/contact', options),
      api.get('/contact/desks/', options),
      api.get('/studio/', options),
    ])
      .then(([page, contact, studio]) =>
        setState({
          status: 'ready',
          page,
          desks: contact.desks ?? [],
          studio,
        }),
      )
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState({ status: 'error', page: null, desks: [], studio: null })
      })

    return () => controller.abort()
  }, [])

  const { page, desks, studio } = state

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
            {page?.title ?? 'Contact'}
          </h1>

          {page?.intro && (
            <p className="mt-6 max-w-[52ch] text-[clamp(1rem,1.5vw,1.15rem)] leading-[1.65] text-muted">
              {page.intro}
            </p>
          )}

          {desks.length > 0 && (
            <div
              data-testid="desk-grid"
              className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {desks.map((desk) => (
                <DeskCard key={desk.id} desk={desk} />
              ))}
            </div>
          )}

          {/* The same details the footer carries, for anyone who would rather
              write directly than pick a desk. */}
          {studio && (
            <section className="mt-16 border-t border-white/[0.07] pt-9">
              <h2 className="text-[0.7rem] font-semibold tracking-[0.2em] text-dim uppercase">
                Or write to us directly
              </h2>

              <div className="mt-4 flex flex-col gap-1 text-[0.95rem] leading-[1.7]">
                <a
                  href={`mailto:${studio.email}`}
                  className="text-ink no-underline transition-colors duration-200 ease-smooth hover:text-accent"
                >
                  {studio.email}
                </a>
                <a
                  href={`tel:${studio.phone.replace(/\s+/g, '')}`}
                  className="text-ink no-underline transition-colors duration-200 ease-smooth hover:text-accent"
                >
                  {studio.phone}
                </a>
                <address className="mt-2 text-muted not-italic">
                  {studio.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </div>
            </section>
          )}

          {page?.body && (
            <section className="mt-12 border-t border-white/[0.07] pt-9">
              <p className="max-w-[72ch] text-[0.95rem] leading-[1.8] whitespace-pre-wrap text-muted">
                {page.body}
              </p>
            </section>
          )}
        </>
      )}
    </main>
  )
}
