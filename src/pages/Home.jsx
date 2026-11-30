import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import FilmRail from '@/components/home/FilmRail'
import HeroCarousel from '@/components/home/HeroCarousel'
import { api } from '@/lib/api'

/**
 * The landing page: a full-bleed reel, then the catalogue in horizontal rows.
 *
 * One request. The hero and every rail read the same catalogue, so fetching
 * per row would spend the first second rendering empty boxes for data the
 * server already had in hand.
 *
 * Both halves are editor-controlled — a film joins the hero with a checkbox,
 * and the rows are HomeRail records that can be retitled, reordered or
 * retired without a deploy.
 */
export default function Home() {
  const [state, setState] = useState({ status: 'loading', hero: [], rails: [] })

  useEffect(() => {
    const controller = new AbortController()

    api
      .get('/home/', { signal: controller.signal })
      .then((data) =>
        setState({ status: 'ready', hero: data.hero, rails: data.rails }),
      )
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setState({ status: 'error', hero: [], rails: [] })
        }
      })

    return () => controller.abort()
  }, [])

  return (
    <main id="main">
      {/* Reserve the hero's height from the first paint, so the page does not
          jump when the reel arrives. */}
      {state.status !== 'ready' && (
        <div className="relative h-[max(520px,100svh)] w-full overflow-hidden bg-bg">
          <div
            aria-hidden="true"
            className="glow-gold pointer-events-none absolute -top-[20%] left-1/2 h-[70vw] max-h-[800px] w-[90vw] max-w-[1200px] -translate-x-1/2 rounded-full blur-[90px]"
          />
          <div className="absolute inset-x-0 bottom-0 px-4 pb-[clamp(5rem,12vh,9rem)] sm:px-6 lg:px-10">
            <div className="mx-auto max-w-[1440px]">
              <p className="text-[0.68rem] font-semibold tracking-[0.26em] text-dim uppercase">
                {state.status === 'error' ? 'Catalogue unavailable' : 'Cryptid Films'}
              </p>
              <h1 className="mt-4 max-w-[16ch] text-[clamp(2.25rem,6.5vw,5rem)] leading-[1.02] font-extrabold tracking-[-0.045em]">
                Stories that
                <span className="text-accent italic"> refuse to stay </span>
                hidden.
              </h1>
              {state.status === 'error' && (
                <p className="mt-5 max-w-[46ch] text-[0.95rem] leading-[1.6] text-muted">
                  The catalogue could not be loaded just now. Everything else on
                  the site still works.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {state.status === 'ready' && state.hero.length > 0 && (
        <HeroCarousel slides={state.hero} />
      )}

      {/* The rails sit on a hairline so the reel reads as a separate surface
          rather than bleeding into the catalogue. */}
      <div className="border-t border-white/[0.06]">
        {state.rails.map((rail) => (
          <FilmRail key={rail.id} rail={rail} />
        ))}
      </div>

      <section className="mx-auto max-w-[1440px] border-t border-white/[0.06] px-4 py-[clamp(4rem,9vw,7rem)] sm:px-6 lg:px-10">
        <p className="text-[0.7rem] font-semibold tracking-[0.24em] text-accent uppercase">
          Kathmandu · Est. 2014
        </p>
        <h2 className="mt-5 max-w-[22ch] text-[clamp(1.75rem,4vw,3rem)] leading-[1.08] font-bold tracking-[-0.03em]">
          An independent studio, start to finish.
        </h2>
        <p className="mt-6 max-w-[52ch] text-[clamp(0.95rem,1.4vw,1.1rem)] leading-[1.7] text-muted">
          Cryptid Films makes features, short films and documentaries — and
          takes the same work on for other studios, from first treatment
          through to the final grade.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            to="/services"
            className="group inline-flex items-center gap-2 rounded-full border border-accent bg-accent px-[1.5rem] py-[0.8rem] text-[0.75rem] font-semibold tracking-[0.07em] text-accent-ink uppercase no-underline transition-shadow duration-300 ease-smooth hover:shadow-[0_14px_36px_-10px_rgb(200_162_74_/_0.6)]"
          >
            What we do
          </Link>
          <Link
            to="/about/story"
            className="inline-flex items-center gap-2 rounded-full border border-white/12 px-[1.5rem] py-[0.8rem] text-[0.75rem] font-semibold tracking-[0.07em] text-muted uppercase no-underline transition-colors duration-300 ease-smooth hover:border-accent/45 hover:text-accent"
          >
            Our story
          </Link>
        </div>
      </section>
    </main>
  )
}
