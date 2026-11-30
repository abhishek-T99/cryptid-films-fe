import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { api } from '@/lib/api'
import NotFound from '@/pages/NotFound'

export default function ServiceDetail() {
  const { slug } = useParams()
  const [state, setState] = useState({ status: 'loading', offering: null })
  const [routed, setRouted] = useState(slug)

  if (routed !== slug) {
    setRouted(slug)
    setState({ status: 'loading', offering: null })
  }

  useEffect(() => {
    const controller = new AbortController()

    api
      .get(`/services/${slug}/`, { signal: controller.signal })
      .then((offering) => setState({ status: 'ready', offering }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState({
          status: error.status === 404 ? 'missing' : 'error',
          offering: null,
        })
      })

    return () => controller.abort()
  }, [slug])

  if (state.status === 'missing') return <NotFound />

  const { offering } = state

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
          This service could not be loaded. Please try again.
        </p>
      )}

      {state.status === 'ready' && (
        <article className="max-w-[70ch]">
          <p className="text-[0.7rem] font-semibold tracking-[0.2em] text-accent uppercase">
            {offering.bucket.title}
          </p>

          <h1 className="mt-5 text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.035em]">
            {offering.label}
          </h1>

          <p className="mt-6 text-[clamp(1rem,1.5vw,1.15rem)] leading-[1.65] text-muted">
            {offering.summary}
          </p>

          {offering.body ? (
            <div className="mt-10 whitespace-pre-wrap text-[0.95rem] leading-[1.8] text-muted">
              {offering.body}
            </div>
          ) : (
            <p className="mt-10 text-[0.9rem] text-dim italic">
              Fuller detail on this service is still being written.
            </p>
          )}

          <Link
            to="/services"
            className="mt-10 inline-block text-[0.78rem] tracking-[0.08em] text-accent uppercase no-underline"
          >
            &larr; All services
          </Link>
        </article>
      )}
    </main>
  )
}
