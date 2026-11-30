import { useEffect, useState } from 'react'

import { api } from '@/lib/api'
import { ChromeContext, FALLBACK_CHROME } from '@/chrome/context'

/**
 * Site chrome — navigation and footer — fetched once at mount.
 *
 * Header.jsx and Footer.jsx used to import their data synchronously at module
 * scope and render it on the first pass, with no loading or error branch.
 * Moving to an API means there IS a first paint with no data, so the shipped
 * modules stay as a frozen fallback rather than being deleted:
 *
 *   - first paint renders the fallback, so the header never flashes empty;
 *   - a successful fetch swaps in the live content;
 *   - a failed fetch leaves the fallback in place, so a backend outage
 *     degrades to slightly stale chrome instead of a headerless site.
 *
 * The honest success metric for this milestone is therefore "Header and
 * Footer no longer import src/data/*.js directly", not "the files are gone".
 */
export function ChromeProvider({ children }) {
  const [chrome, setChrome] = useState(FALLBACK_CHROME)

  useEffect(() => {
    const controller = new AbortController()

    Promise.all([
      api.get('/navigation/', { signal: controller.signal }),
      api.get('/footer/', { signal: controller.signal }),
    ])
      .then(([navigation, footer]) => setChrome({ navigation, footer }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        // Deliberately not surfaced to the user: the fallback is already
        // rendered and correct. Logged so it is visible in development.
        console.warn('Chrome fetch failed; keeping the bundled fallback.', error)
      })

    return () => controller.abort()
  }, [])

  return <ChromeContext value={chrome}>{children}</ChromeContext>
}
