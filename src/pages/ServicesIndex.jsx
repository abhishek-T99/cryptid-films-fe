import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { api } from '@/lib/api'

/**
 * The eight offerings, grouped by bucket.
 *
 * Unenveloped: the endpoint returns a plain array because eight rows never
 * need pagination. `/api/movies/` is the one paginated endpoint here.
 */
export default function ServicesIndex() {
  const [state, setState] = useState({ status: 'loading', offerings: [] })

  useEffect(() => {
    const controller = new AbortController()

    api
      .get('/services/', { signal: controller.signal })
      .then((offerings) => setState({ status: 'ready', offerings }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', offerings: [] })
      })

    return () => controller.abort()
  }, [])

  const buckets = []
  for (const offering of state.offerings) {
    let bucket = buckets.find((b) => b.id === offering.bucket.id)
    if (!bucket) {
      bucket = { ...offering.bucket, offerings: [] }
      buckets.push(bucket)
    }
    bucket.offerings.push(offering)
  }

  return (
    <main
      id="main"
      className="mx-auto min-h-svh max-w-[1440px] px-4 pt-36 pb-24 sm:px-6 lg:px-10"
    >
      <h1 className="text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.035em]">
        Our Services
      </h1>

      {state.status === 'loading' && (
        <p className="mt-8 text-[0.78rem] tracking-[0.18em] text-dim uppercase">
          Loading&hellip;
        </p>
      )}

      {state.status === 'error' && (
        <p className="mt-8 text-[0.9rem] text-error">
          These could not be loaded. Please try again.
        </p>
      )}

      {buckets.map((bucket) => (
        <section key={bucket.id} className="mt-16">
          <h2 className="text-[0.65rem] font-semibold tracking-[0.18em] text-dim uppercase">
            {bucket.title}
          </h2>
          <ul className="mt-6 grid list-none grid-cols-1 gap-[0.35rem] p-0 sm:grid-cols-2">
            {bucket.offerings.map((offering) => (
              <li key={offering.slug}>
                <Link
                  to={offering.path}
                  className="group block rounded-[0.65rem] border border-transparent px-4 py-4 no-underline transition-colors duration-200 ease-smooth hover:border-accent/30 hover:bg-accent/[0.05]"
                >
                  <span className="block text-[1rem] font-medium transition-colors duration-200 ease-smooth group-hover:text-accent">
                    {offering.label}
                  </span>
                  <span className="mt-1 block text-[0.85rem] leading-[1.5] text-faint">
                    {offering.summary}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
