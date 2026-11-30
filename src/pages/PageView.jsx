import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

import { api } from '@/lib/api'
import NotFound from '@/pages/NotFound'

/**
 * Renders whatever page the backend serves at this route.
 *
 * The path is sent as a QUERY PARAM rather than a URL segment — see
 * pages/views.py for why. The route path the browser is on is exactly the
 * `path` the API expects: leading slash, no trailing slash.
 */
export default function PageView() {
  const { pathname } = useLocation()
  const [state, setState] = useState({ status: 'loading', page: null })
  const [routed, setRouted] = useState(pathname)

  // Reset to the loading state during render rather than inside the effect,
  // so navigating away does not briefly show the previous page's content.
  // Adjusting state in render is the documented pattern; an effect here would
  // cost a second render pass and flash stale copy.
  if (routed !== pathname) {
    setRouted(pathname)
    setState({ status: 'loading', page: null })
  }

  useEffect(() => {
    const controller = new AbortController()

    api
      .get(`/pages/?path=${encodeURIComponent(pathname)}`, {
        signal: controller.signal,
      })
      .then((page) => setState({ status: 'ready', page }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState({
          status: error.status === 404 ? 'missing' : 'error',
          page: null,
        })
      })

    return () => controller.abort()
  }, [pathname])

  if (state.status === 'missing') return <NotFound />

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
        <article className="max-w-[70ch]">
          <h1 className="text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.035em]">
            {state.page.title}
          </h1>

          {state.page.intro && (
            <p className="mt-6 text-[clamp(1rem,1.5vw,1.15rem)] leading-[1.65] text-muted">
              {state.page.intro}
            </p>
          )}

          {state.page.effective_date && (
            <p className="mt-6 text-[0.78rem] text-dim">
              Last updated {state.page.effective_date}
            </p>
          )}

          {state.page.body && (
            // Markdown is rendered in M3+ once react-markdown lands; until
            // then the raw text is shown rather than silently dropped.
            <div className="mt-10 whitespace-pre-wrap text-[0.95rem] leading-[1.8] text-muted">
              {state.page.body}
            </div>
          )}
        </article>
      )}
    </main>
  )
}
