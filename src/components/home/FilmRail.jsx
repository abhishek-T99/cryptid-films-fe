import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * One horizontal row of films.
 *
 * Native overflow scrolling with scroll-snap, not a JS-driven track: trackpad,
 * touch, shift-wheel and keyboard all work for free, the scrollbar reflects
 * reality, and there is no layout to recompute on resize. The arrows just
 * call `scrollBy` — they are a convenience over the native behaviour, not a
 * replacement for it.
 *
 * The arrows hide when there is nothing to scroll to in that direction, so
 * they never promise motion that will not happen.
 */
export default function FilmRail({ rail }) {
  const trackRef = useRef(null)
  const [edges, setEdges] = useState({ start: false, end: false })

  useEffect(() => {
    const track = trackRef.current
    if (!track) return undefined

    const update = () => {
      const { scrollLeft, scrollWidth, clientWidth } = track
      setEdges({
        start: scrollLeft > 4,
        // A pixel of slack: fractional widths mean the end is rarely exact.
        end: scrollLeft + clientWidth < scrollWidth - 4,
      })
    }

    update()
    track.addEventListener('scroll', update, { passive: true })

    // Content and viewport both change the answer.
    const observer = new ResizeObserver(update)
    observer.observe(track)

    return () => {
      track.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [rail.films.length])

  const scrollByPage = (direction) => {
    const track = trackRef.current
    if (!track) return
    // ~85% of a viewport-width, so the card you were reading stays partly in
    // view and you keep your place.
    track.scrollBy({ left: direction * track.clientWidth * 0.85, behavior: 'smooth' })
  }

  if (!rail.films.length) return null

  return (
    <section className="py-[clamp(2.5rem,5vw,4rem)]">
      <div className="mx-auto flex max-w-[1440px] items-end gap-6 px-4 sm:px-6 lg:px-10">
        <div>
          <h2 className="text-[clamp(1.25rem,2.4vw,1.75rem)] font-bold tracking-[-0.02em]">
            {rail.title}
          </h2>
          {rail.subtitle && (
            <p className="mt-1.5 text-[0.85rem] text-faint">{rail.subtitle}</p>
          )}
        </div>

        <div className="ms-auto flex shrink-0 items-center gap-3">
          {rail.href && (
            <Link
              to={rail.href}
              className="hidden text-[0.72rem] font-medium tracking-[0.1em] text-accent uppercase no-underline sm:inline"
            >
              See all
            </Link>
          )}

          {(edges.start || edges.end) && (
            <div className="hidden gap-2 sm:flex">
              {[
                ['Scroll left', -1, 'M13 1.5L4.5 10l8.5 8.5', edges.start],
                ['Scroll right', 1, 'M5 1.5L13.5 10 5 18.5', edges.end],
              ].map(([label, direction, path, enabled]) => (
                <button
                  key={label}
                  type="button"
                  aria-label={`${label} in ${rail.title}`}
                  disabled={!enabled}
                  onClick={() => scrollByPage(direction)}
                  className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-white/12 text-muted transition-colors duration-300 ease-smooth hover:border-accent/50 hover:text-accent disabled:cursor-default disabled:opacity-25 disabled:hover:border-white/12 disabled:hover:text-muted"
                >
                  <svg viewBox="0 0 18 20" className="h-3 w-3" aria-hidden="true">
                    <path
                      d={path}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="relative mx-auto mt-7 max-w-[1440px]">
        {/* Edge fades, so a card sliced by the viewport reads as "more over
            here" rather than as a broken layout. Pointer-events off, or they
            would eat clicks on the cards beneath. */}
        {edges.start && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-bg to-transparent"
          />
        )}
        {edges.end && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-bg to-transparent"
          />
        )}

        <ul
          ref={trackRef}
          className="m-0 flex snap-x snap-mandatory list-none gap-5 overflow-x-auto scroll-smooth scroll-px-4 px-4 pb-4 [scrollbar-width:none] sm:scroll-px-6 sm:px-6 lg:scroll-px-10 lg:px-10 [&::-webkit-scrollbar]:hidden"
        >
          {rail.films.map((film) => (
            <li
              key={film.slug}
              className="w-[clamp(200px,52vw,275px)] shrink-0 snap-start"
            >
              <Link
                to={film.path}
                className="group block rounded-[0.9rem] border border-white/[0.07] bg-white/[0.02] p-[0.55rem] no-underline transition-colors duration-300 ease-smooth hover:border-accent/40 hover:bg-accent/[0.05]"
              >
                <span className="block aspect-[2/3] overflow-hidden rounded-[0.55rem] bg-surface">
                  {film.poster && (
                    <img
                      src={film.poster.src}
                      alt={film.poster.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-105 motion-reduce:transform-none"
                    />
                  )}
                </span>

                <span className="block px-[0.35rem] pt-4 pb-[0.3rem]">
                  <span className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-[0.6rem] font-semibold tracking-[0.11em] text-accent uppercase">
                      {film.meta}
                    </span>
                    {film.is_now_showing && (
                      // Dot plus words, no pill. The dot is decorative — the
                      // text is what carries the meaning, so the status does
                      // not depend on telling green from grey.
                      <span className="flex shrink-0 items-center gap-[0.4rem] whitespace-nowrap">
                        <span
                          aria-hidden="true"
                          className="h-[6px] w-[6px] rounded-full bg-ok shadow-[0_0_0_3px_rgb(76_169_107_/_0.16)]"
                        />
                        <span className="text-[0.55rem] font-semibold tracking-[0.12em] text-ok uppercase">
                          Now showing
                        </span>
                      </span>
                    )}
                  </span>

                  <span className="mt-2 block text-[1.05rem] font-semibold transition-colors duration-200 ease-smooth group-hover:text-accent">
                    {film.title}
                  </span>
                </span>
              </Link>
            </li>
          ))}

          {rail.href && (
            <li className="w-[clamp(140px,40vw,180px)] shrink-0 snap-start">
              <Link
                to={rail.href}
                className="group flex h-full min-h-[200px] flex-col items-center justify-center gap-3 rounded-[0.9rem] border border-dashed border-white/12 text-[0.72rem] font-medium tracking-[0.1em] text-muted uppercase no-underline transition-colors duration-300 ease-smooth hover:border-accent/50 hover:text-accent"
              >
                <svg viewBox="0 0 14 10" aria-hidden="true" className="h-[10px] w-[16px] transition-transform duration-300 ease-smooth group-hover:translate-x-1">
                  <path
                    d="M1 5h11M8.5 1.5L12 5l-3.5 3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                See all
              </Link>
            </li>
          )}
        </ul>
      </div>
    </section>
  )
}
