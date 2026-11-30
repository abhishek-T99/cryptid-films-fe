import { useEffect, useRef, useState } from 'react'

/**
 * Clips from the film: images, one screen-width at a time.
 *
 * These are `stills` in the API and in the database — "clip" is the studio's
 * word and therefore the one the page and the CMS print. See MovieStill on
 * the backend for why both survive.
 *
 * Native overflow scrolling with scroll-snap, the same choice FilmRail makes
 * and for the same reasons: trackpad, touch, shift-wheel and keyboard all
 * work for free, the scrollbar reflects reality, and nothing has to be
 * recomputed on resize. The arrows only call `scrollBy`.
 *
 * Each clip is just under the full width rather than exactly it, so a sliver
 * of the next one shows. A full-width carousel with nothing peeking reads as
 * a single image with a stray arrow beside it.
 */
export default function ClipRail({ clips, title = 'Clips' }) {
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

    const observer = new ResizeObserver(update)
    observer.observe(track)

    return () => {
      track.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [clips?.length])

  const scrollByPage = (direction) => {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({
      left: direction * track.clientWidth * 0.9,
      behavior: 'smooth',
    })
  }

  if (!clips?.length) return null

  const arrow = (label, delta, path, hidden) => (
    <button
      type="button"
      onClick={() => scrollByPage(delta)}
      aria-label={label}
      // Hidden means gone from the tab order too: a control you cannot see
      // but can still focus is a trap.
      aria-hidden={hidden}
      tabIndex={hidden ? -1 : 0}
      className={`grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 bg-bg/60 text-ink transition-opacity duration-300 ease-smooth hover:border-accent/60 hover:text-accent ${
        hidden ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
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
    <section className="mt-14 border-t border-white/[0.07] pt-10">
      <div className="flex items-end justify-between gap-6">
        <h2 className="text-[0.7rem] font-semibold tracking-[0.2em] text-dim uppercase">
          {title}
        </h2>

        {clips.length > 1 && (
          <div className="flex items-center gap-3">
            <span className="text-[0.7rem] tracking-[0.12em] text-dim uppercase">
              {clips.length} clips
            </span>
            {arrow('Previous clip', -1, 'M15 18l-6-6 6-6', !edges.start)}
            {arrow('Next clip', 1, 'M9 18l6-6-6-6', !edges.end)}
          </div>
        )}
      </div>

      <div className="relative mt-6">
        {/* Edge fades mark a clip sliced by the viewport as "more over here"
            rather than as a broken layout. Pointer-events off, or they eat
            clicks on the image beneath. */}
        {edges.start && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-bg to-transparent"
          />
        )}
        {edges.end && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-bg to-transparent"
          />
        )}

        <ul
          ref={trackRef}
          data-testid="clip-track"
          className="m-0 flex snap-x snap-mandatory list-none gap-6 overflow-x-auto scroll-smooth p-0 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {clips.map((clip, index) => (
            <li
              key={`${clip.image.src}-${index}`}
              className="w-[calc(100%-3rem)] shrink-0 snap-start"
            >
              <figure className="m-0">
                <div className="aspect-video overflow-hidden rounded-[0.75rem] border border-white/[0.07] bg-surface">
                  <img
                    src={clip.image.src}
                    // The uploaded alt text, and an empty string when there is
                    // none: a caption repeated into alt is noise to a screen
                    // reader that has just read the caption.
                    alt={clip.image.alt ?? ''}
                    width={clip.image.width ?? undefined}
                    height={clip.image.height ?? undefined}
                    // The first clip is likely on screen when the section is
                    // reached; the rest wait until they are scrolled to.
                    loading={index === 0 ? 'eager' : 'lazy'}
                    className="h-full w-full object-cover"
                  />
                </div>
                {clip.caption && (
                  <figcaption className="mt-3 text-[0.8rem] text-ink">
                    {clip.caption}
                  </figcaption>
                )}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
