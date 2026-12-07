import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import ClipRail from '@/components/ClipRail'
import { api } from '@/lib/api'
import NotFound from '@/pages/NotFound'

/**
 * One film.
 *
 * Every block below renders nothing at all when its data is absent. That is
 * not defensive coding, it is the shape of the content: a film in development
 * has no runtime, no credits and no trailer, and a page that prints "Credits"
 * over an empty space reads as broken rather than as early.
 *
 * The API already drops blank specs and empty departments, so the guards here
 * are one falsy check per section rather than the rule reimplemented.
 */

const SECTION = 'mt-14 border-t border-white/[0.07] pt-10'
const SECTION_TITLE =
  'text-[0.7rem] font-semibold tracking-[0.2em] text-dim uppercase'

function Section({ title, children }) {
  return (
    <section className={SECTION}>
      <h2 className={SECTION_TITLE}>{title}</h2>
      {children}
    </section>
  )
}

/** The vertical fact list: format and stage, then whatever specs exist. */
function Specs({ film }) {
  const rows = [
    // The *_label fields, not the raw enums: `format` and `production_stage`
    // are machine values that other code compares against, and printing them
    // put "in_production" on a public page, underscore and all.
    { label: 'Format', value: film.format_label },
    { label: 'Stage', value: film.stage_label },
    ...(film.technical ?? []),
  ].filter((row) => row.value)

  if (rows.length === 0) return null

  return (
    <dl className="m-0 grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-6 gap-y-3 text-[0.85rem]">
      {rows.map((row) => (
        <div key={row.label} className="contents">
          <dt className="text-[0.62rem] leading-[1.9] tracking-[0.16em] text-dim uppercase">
            {row.label}
          </dt>
          <dd className="m-0 text-ink">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Accolades({ accolades }) {
  if (!accolades?.length) return null

  return (
    <Section title="Accolades">
      <ul className="m-0 mt-6 flex list-none flex-col gap-4 p-0">
        {accolades.map((item, index) => (
          <li
            key={`${item.body}-${index}`}
            className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
          >
            {/* A win and a selection are not the same news, so they do not
                read the same. The word carries it either way — the accent is
                a second signal, not the only one. */}
            <span
              className={`text-[0.6rem] font-semibold tracking-[0.14em] uppercase ${
                item.outcome === 'won' ? 'text-accent' : 'text-dim'
              }`}
            >
              {item.outcome_label}
            </span>
            <span className="text-[0.95rem] text-ink">
              {item.award || item.category || item.body}
            </span>
            {item.award && (
              <span className="text-[0.85rem] text-muted">{item.body}</span>
            )}
            {item.award && item.category && (
              <span className="text-[0.8rem] text-faint">{item.category}</span>
            )}
            {item.year && (
              <span className="text-[0.8rem] text-faint">{item.year}</span>
            )}
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Credits({ credits }) {
  if (!credits?.length) return null

  return (
    <Section title="Credits">
      <div className="mt-6 flex flex-col gap-7">
        {credits.map((group) => (
          <div key={group.department}>
            <h3 className="text-[0.62rem] font-semibold tracking-[0.16em] text-accent uppercase">
              {group.label}
            </h3>
            <dl className="m-0 mt-3 grid grid-cols-1 gap-x-8 gap-y-2 text-[0.88rem] sm:grid-cols-2">
              {group.entries.map((entry, index) => (
                <div
                  key={`${entry.role}-${entry.name}-${index}`}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-white/[0.05] pb-2"
                >
                  <dt className="text-muted">{entry.role}</dt>
                  <dd className="m-0 text-ink">
                    {/* `path` is present only when that person has a profile
                        worth opening, so this never links to an empty page. */}
                    {entry.path ? (
                      <Link
                        to={entry.path}
                        className="text-ink no-underline transition-colors duration-200 ease-smooth hover:text-accent"
                      >
                        {entry.name}
                      </Link>
                    ) : (
                      entry.name
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Videos({ videos }) {
  if (!videos?.length) return null

  return (
    <Section title={videos.length > 1 ? 'Trailers' : 'Trailer'}>
      {/* A lone trailer gets the full width of the page — it is the one piece
          of this film anyone can actually watch, and it was previously boxed
          into the 72ch reading column and then halved. Two or more share the
          row, because a stack of full-width 16:9 frames is a lot of scrolling
          for what is mostly B-roll. */}
      <div
        className={`mt-6 grid grid-cols-1 gap-8 ${
          videos.length > 1 ? 'lg:grid-cols-2' : ''
        }`}
      >
        {videos.map((video) => (
          <figure key={video.embed_url} className="m-0">
            <div className="aspect-video overflow-hidden rounded-[0.75rem] border border-white/[0.07] bg-surface">
              {/* `embed_url` is rebuilt by the backend from a parsed provider
                  and video id, and the URL an editor typed is never
                  serialised — so there is nothing reachable here to frame but
                  a host this project chose. */}
              <iframe
                src={video.embed_url}
                title={video.title}
                loading="lazy"
                className="h-full w-full border-0"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <figcaption className="mt-3 text-[0.8rem] text-muted">
              {video.title}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  )
}

export default function MovieDetail() {
  const { slug } = useParams()
  const [state, setState] = useState({ status: 'loading', film: null })
  const [routed, setRouted] = useState(slug)

  if (routed !== slug) {
    setRouted(slug)
    setState({ status: 'loading', film: null })
  }

  useEffect(() => {
    const controller = new AbortController()

    api
      .get(`/movies/${slug}/`, { signal: controller.signal })
      .then((film) => setState({ status: 'ready', film }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState({
          status: error.status === 404 ? 'missing' : 'error',
          film: null,
        })
      })

    return () => controller.abort()
  }, [slug])

  // A slug that is not in the catalogue really is a missing page.
  if (state.status === 'missing') return <NotFound />

  const { film } = state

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
          This film could not be loaded. Please try again.
        </p>
      )}

      {state.status === 'ready' && (
        <article className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
          <div className="max-w-[72ch]">
            <p className="text-[0.7rem] font-semibold tracking-[0.2em] text-accent uppercase">
              {film.meta}
            </p>

            <h1 className="mt-5 text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.035em]">
              {film.title}
            </h1>

            {film.logline && (
              <p className="mt-6 text-[clamp(1rem,1.5vw,1.15rem)] leading-[1.65] text-muted">
                {film.logline}
              </p>
            )}

            {film.synopsis && (
              <Section title="Synopsis">
                <p className="mt-5 text-[0.95rem] leading-[1.8] whitespace-pre-wrap text-muted">
                  {film.synopsis}
                </p>
              </Section>
            )}

            <Accolades accolades={film.accolades} />
            <Credits credits={film.credits} />
          </div>

          <aside className="flex flex-col gap-8">
            {film.poster && (
              // `self-start` is load-bearing: a grid item stretches to the row
              // height by default, and an <img> with `w-full` and auto height
              // stretches with it — distorting the poster on any page whose
              // left column runs long. Harmless at 16:10, obvious at 2:3.
              <img
                src={film.poster.src}
                alt={film.poster.alt}
                className="w-full self-start rounded-[0.9rem] border border-white/[0.07]"
              />
            )}
            <Specs film={film} />
          </aside>
        </article>
      )}

      {state.status === 'ready' && (
        // OUTSIDE the two-column grid on purpose. Inside it the trailer
        // inherited the 72ch reading measure and rendered about a quarter of
        // the page wide — the right width for prose is the wrong width for
        // the only thing on this page you can actually watch.
        <>
          {/* Clips first: "more of the film", then the pitch. They come from
              `stills` — images uploaded in the CMS, not embeds. */}
          <ClipRail clips={film.stills} />
          <Videos videos={film.trailers} />

          <Link
            to="/movies"
            className="mt-14 inline-block text-[0.78rem] tracking-[0.08em] text-accent uppercase no-underline"
          >
            &larr; All films
          </Link>
        </>
      )}
    </main>
  )
}
