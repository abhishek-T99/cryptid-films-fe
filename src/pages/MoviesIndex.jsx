import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { api } from '@/lib/api'
import {
  MOVIE_ROUTE_HEADINGS,
  MOVIE_ROUTE_QUERIES,
} from '@/data/movieRoutes'

export default function MoviesIndex() {
  const { pathname } = useLocation()
  const [state, setState] = useState({ status: 'loading', films: [] })
  const [routed, setRouted] = useState(pathname)

  // Reset during render rather than in the effect, so switching routes does
  // not briefly show the previous filter's results.
  if (routed !== pathname) {
    setRouted(pathname)
    setState({ status: 'loading', films: [] })
  }

  useEffect(() => {
    const controller = new AbortController()
    const query = new URLSearchParams(MOVIE_ROUTE_QUERIES[pathname] ?? {})

    api
      .get(`/movies/?${query}`, { signal: controller.signal })
      // THE ONE ENVELOPED ENDPOINT in this API: it is paginated, so the
      // results live under `.results`. Everything else returns a flat object.
      .then((page) => setState({ status: 'ready', films: page.results }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', films: [] })
      })

    return () => controller.abort()
  }, [pathname])

  return (
    <main
      id="main"
      className="mx-auto min-h-svh max-w-[1440px] px-4 pt-36 pb-24 sm:px-6 lg:px-10"
    >
      <h1 className="text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.035em]">
        {MOVIE_ROUTE_HEADINGS[pathname] ?? 'Our Movies'}
      </h1>

      {state.status === 'loading' && (
        <p className="mt-8 text-[0.78rem] tracking-[0.18em] text-dim uppercase">
          Loading&hellip;
        </p>
      )}

      {state.status === 'error' && (
        <p className="mt-8 text-[0.9rem] text-error">
          The catalogue could not be loaded. Please try again.
        </p>
      )}

      {state.status === 'ready' && state.films.length === 0 && (
        <p className="mt-8 text-[0.95rem] text-muted">
          Nothing here yet.
        </p>
      )}

      {state.status === 'ready' && state.films.length > 0 && (
        <ul className="mt-12 grid list-none grid-cols-2 gap-x-12 gap-y-12 p-0 sm:grid-cols-3 lg:grid-cols-4">
          {state.films.map((film) => (
            <li key={film.slug}>
              <Link
                to={film.path}
                className="group block rounded-[0.9rem] border border-white/[0.07] bg-white/[0.02] p-[0.6rem] no-underline transition-colors duration-300 ease-smooth hover:border-accent/40 hover:bg-accent/[0.05]"
              >
                {film.poster && (
                  <span className="block aspect-[2/3] overflow-hidden rounded-[0.55rem] bg-surface">
                    <img
                      src={film.poster.src}
                      alt={film.poster.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-600 ease-smooth group-hover:scale-105"
                    />
                  </span>
                )}
                <span className="block px-[0.35rem] pt-4 pb-[0.35rem]">
                  <span className="block text-[0.62rem] font-semibold tracking-[0.16em] text-accent uppercase">
                    {film.meta}
                  </span>
                  <span className="mt-2 block text-[1.05rem] font-semibold">
                    {film.title}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
