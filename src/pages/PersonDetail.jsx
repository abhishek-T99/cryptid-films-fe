import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { api } from '@/lib/api'
import NotFound from '@/pages/NotFound'

/**
 * One person.
 *
 * Same shape as a film page and for the same reason: every block renders
 * nothing when its data is absent, so a profile with a bio and no awards
 * shows a bio and no empty "Achievements" heading.
 *
 * The filmography is not typed here — it is derived from the credit rolls
 * through the person FK on Credit, which is the whole reason that FK exists.
 */

const SECTION = 'mt-14 border-t border-white/[0.07] pt-10'
const SECTION_TITLE =
  'text-[0.7rem] font-semibold tracking-[0.2em] text-dim uppercase'

function Achievements({ achievements }) {
  if (!achievements?.length) return null

  return (
    <section className={SECTION}>
      <h2 className={SECTION_TITLE}>Achievements</h2>
      <ul className="m-0 mt-6 flex list-none flex-col gap-4 p-0">
        {achievements.map((item, index) => (
          <li
            key={`${item.body}-${index}`}
            className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
          >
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
            {item.year && (
              <span className="text-[0.8rem] text-faint">{item.year}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

function Filmography({ films }) {
  if (!films?.length) return null

  return (
    <section className={SECTION}>
      <h2 className={SECTION_TITLE}>Films</h2>
      <ul className="m-0 mt-6 flex list-none flex-col p-0">
        {films.map((film) => (
          <li key={film.path} className="border-b border-white/[0.05]">
            <Link
              to={film.path}
              className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3 text-ink no-underline transition-colors duration-200 ease-smooth hover:text-accent"
            >
              <span className="text-[1rem] font-semibold">{film.title}</span>
              <span className="flex items-baseline gap-4 text-[0.85rem] text-muted">
                <span>{film.role}</span>
                {film.year && <span className="text-faint">{film.year}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function PersonDetail() {
  const { slug } = useParams()
  const [state, setState] = useState({ status: 'loading', person: null })
  const [routed, setRouted] = useState(slug)

  if (routed !== slug) {
    setRouted(slug)
    setState({ status: 'loading', person: null })
  }

  useEffect(() => {
    const controller = new AbortController()

    api
      .get(`/people/${slug}/`, { signal: controller.signal })
      .then((person) => setState({ status: 'ready', person }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState({
          status: error.status === 404 ? 'missing' : 'error',
          person: null,
        })
      })

    return () => controller.abort()
  }, [slug])

  // A slug nobody on the roster answers to really is a missing page.
  if (state.status === 'missing') return <NotFound />

  const { person } = state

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
          This profile could not be loaded. Please try again.
        </p>
      )}

      {state.status === 'ready' && (
        <article className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
          <div className="max-w-[72ch]">
            <p className="text-[0.7rem] font-semibold tracking-[0.2em] text-accent uppercase">
              {person.department_label}
            </p>

            <h1 className="mt-5 text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.035em]">
              {person.name}
            </h1>

            <p className="mt-4 text-[clamp(1rem,1.5vw,1.15rem)] text-muted">
              {person.role}
            </p>

            {person.bio && (
              <p className="mt-8 text-[0.95rem] leading-[1.8] whitespace-pre-wrap text-muted">
                {person.bio}
              </p>
            )}

            <Achievements achievements={person.achievements} />
            <Filmography films={person.filmography} />

            <Link
              to="/about/team"
              className="mt-14 inline-block text-[0.78rem] tracking-[0.08em] text-accent uppercase no-underline"
            >
              &larr; The team
            </Link>
          </div>

          <aside>
            {person.photo && (
              // self-start, or a grid item stretches to the row height and an
              // <img> with w-full and auto height distorts with it.
              <img
                src={person.photo.src}
                alt={person.photo.alt ?? ''}
                className="w-full self-start rounded-[0.9rem] border border-white/[0.07]"
              />
            )}
          </aside>
        </article>
      )}
    </main>
  )
}
