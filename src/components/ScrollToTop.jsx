import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * Put a new page at the top, the way a full page load would.
 *
 * The browser only resets scroll on a real navigation. Client-side routing
 * swaps the DOM underneath a scrolled window, so following "Feature Films"
 * from the footer landed you partway down the next page — or at its very
 * bottom, when the new page happened to be tall enough.
 *
 * Three cases, deliberately distinguished:
 *
 *   POP      Back and forward. Left alone — the browser's own scroll
 *            restoration already returns you to where you were, and
 *            overriding it would replace correct behaviour with a jump to
 *            the top.
 *   #hash    Scroll to the target, not to the top; a link to a section
 *            means that section.
 *   PUSH     Top of the page, instantly. Not `smooth`: a navigation that
 *            animates a scroll through content you did not ask to see
 *            reads as lag, and the new page is already painted.
 *
 * `useLayoutEffect` rather than `useEffect` so the move happens before the
 * browser paints — otherwise the new page shows for one frame at the old
 * scroll offset.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()

  useLayoutEffect(() => {
    if (navigationType === 'POP') return

    if (hash) {
      const target = document.querySelector(hash)
      if (target) {
        target.scrollIntoView()
        return
      }
    }

    window.scrollTo(0, 0)
  }, [pathname, hash, navigationType])

  return null
}
