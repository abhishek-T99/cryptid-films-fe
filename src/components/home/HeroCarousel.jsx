import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * The full-bleed reel at the top of the homepage.
 *
 * Every slide stays mounted and is crossfaded rather than swapped, so the
 * browser never re-decodes an image mid-transition and the incoming frame is
 * already painted when the fade starts. The slow scale on the active slide is
 * a Ken Burns drift — it keeps a still image from reading as a dead screen.
 *
 * Autoplay pauses while the pointer is over it, while anything inside has
 * focus, and while the tab is hidden — an unseen carousel advancing is just
 * wasted work and a surprise when you come back.
 *
 * Under `prefers-reduced-motion` it does not auto-advance and does not drift;
 * the arrows and dots still work, so nothing becomes unreachable.
 */

const INTERVAL_MS = 7000

export default function HeroCarousel({ slides }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const regionRef = useRef(null)

  const count = slides.length
  const go = useCallback((next) => setIndex(((next % count) + count) % count), [count])

  // One timer, restarted whenever the slide or pause state changes — so a
  // manual advance also resets the dwell time rather than cutting it short.
  useEffect(() => {
    if (paused || count < 2) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const timer = setTimeout(() => go(index + 1), INTERVAL_MS)
    return () => clearTimeout(timer)
  }, [index, paused, count, go])

  // A carousel advancing in a background tab is wasted work, and lands the
  // reader somewhere unexpected when they return.
  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      go(index + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go(index - 1)
    }
  }

  if (!count) return null

  const arrow = (label, delta, path) => (
    <button
      type="button"
      aria-label={label}
      onClick={() => go(index + delta)}
      className="pointer-events-auto grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 bg-bg/35 text-ink backdrop-blur-sm transition-colors duration-300 ease-smooth hover:border-accent/60 hover:bg-bg/60 hover:text-accent sm:h-11 sm:w-11"
    >
      <svg viewBox="0 0 18 20" className="h-3.5 w-3.5" aria-hidden="true">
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
  )

  return (
    <section
      ref={regionRef}
      aria-roledescription="carousel"
      aria-label="Featured films"
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!regionRef.current?.contains(event.relatedTarget)) setPaused(false)
      }}
      className="relative h-[max(520px,100svh)] w-full overflow-hidden bg-bg"
    >
      {slides.map((film, slideIndex) => {
        const active = slideIndex === index
        // The reel is the page's primary content, so the slide on show
        // carries the h1. The others stay h2: they are aria-hidden, so a
        // screen reader is only ever offered one top-level heading, and the
        // rails below sit at h2 underneath it.
        const Heading = active ? 'h1' : 'h2'
        return (
          <article
            key={film.slug}
            aria-roledescription="slide"
            aria-label={`${slideIndex + 1} of ${count}: ${film.title}`}
            aria-hidden={!active}
            {...(active ? {} : { inert: true })}
            className={`absolute inset-0 transition-opacity duration-1000 ease-smooth ${
              active ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {film.backdrop && (
              <img
                src={film.backdrop.src}
                alt={film.backdrop.alt}
                // The first slide is the largest paint on the page; the rest
                // can wait until they are needed.
                loading={slideIndex === 0 ? 'eager' : 'lazy'}
                fetchPriority={slideIndex === 0 ? 'high' : 'low'}
                className={`h-full w-full object-cover transition-transform duration-[8000ms] ease-linear motion-reduce:transform-none ${
                  active ? 'scale-105' : 'scale-100'
                }`}
              />
            )}

            {/* Two washes, not one: a bottom-up ramp so the copy has contrast
                wherever the image is bright, and a gentler left-side ramp so
                the text column stays readable over a busy frame.
                Tuned down from the first pass — stacked at full strength they
                crushed the art to a black rectangle. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-bg via-bg/35 to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-bg/70 via-bg/10 to-transparent"
            />

            <div className="absolute inset-x-0 bottom-0 px-4 pb-[clamp(5rem,12vh,9rem)] sm:px-6 lg:px-10">
              <div
                className={`mx-auto max-w-[1440px] transition-all duration-700 ease-smooth motion-reduce:transition-none ${
                  active ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
              >
                <p className="text-[0.68rem] font-semibold tracking-[0.26em] text-accent uppercase">
                  {film.production_stage === 'completed' && film.is_now_showing
                    ? 'Now showing'
                    : film.meta}
                </p>

                <Heading className="mt-4 max-w-[18ch] text-[clamp(2.25rem,6.5vw,5rem)] leading-[1.02] font-extrabold tracking-[-0.045em]">
                  <Link to={film.path} className="text-ink no-underline">
                    {film.title}
                  </Link>
                </Heading>

                {film.logline && (
                  <p className="mt-5 max-w-[46ch] text-[clamp(0.95rem,1.5vw,1.1rem)] leading-[1.6] text-muted">
                    {film.logline}
                  </p>
                )}

                <Link
                  to={film.path}
                  className="group mt-8 inline-flex items-center gap-2 rounded-full border border-accent px-[1.5rem] py-[0.8rem] text-[0.75rem] font-semibold tracking-[0.07em] text-accent uppercase no-underline transition-colors duration-300 ease-smooth hover:bg-accent hover:text-accent-ink"
                >
                  Read more
                  <svg
                    viewBox="0 0 14 10"
                    aria-hidden="true"
                    className="h-[9px] w-[13px] transition-transform duration-300 ease-smooth group-hover:translate-x-1"
                  >
                    <path
                      d="M1 5h11M8.5 1.5L12 5l-3.5 3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          </article>
        )
      })}

      {count > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[clamp(1.75rem,5vh,3rem)] z-10 px-4 sm:px-6 lg:px-10">
          {/* One centred cluster at the foot of the frame. The arrows flank
              the progress bars rather than sitting apart from them, so the
              controls read as a single object instead of leaving the bars
              stranded against the left edge. */}
          <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-3 sm:gap-5">
            {arrow('Previous film', -1, 'M13 1.5L4.5 10l8.5 8.5')}

            {/* Progress bars rather than dots: they show how many slides
                there are AND how long this one has left. */}
            <ol className="pointer-events-auto m-0 flex list-none gap-2 p-0">
              {slides.map((film, slideIndex) => (
                <li key={film.slug}>
                  <button
                    type="button"
                    aria-label={`Show ${film.title}`}
                    aria-current={slideIndex === index}
                    onClick={() => go(slideIndex)}
                    className="group h-5 w-10 cursor-pointer border-0 bg-transparent p-0 sm:w-14"
                  >
                    <span className="block h-[2px] w-full overflow-hidden rounded-full bg-white/20 transition-colors group-hover:bg-white/35">
                      <span
                        className={`block h-full rounded-full bg-accent transition-[width] ease-linear ${
                          slideIndex === index ? 'w-full' : 'w-0'
                        }`}
                        style={{
                          transitionDuration:
                            slideIndex === index && !paused ? `${INTERVAL_MS}ms` : '300ms',
                        }}
                      />
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            {arrow('Next film', 1, 'M5 1.5L13.5 10 5 18.5')}
          </div>
        </div>
      )}
    </section>
  )
}
