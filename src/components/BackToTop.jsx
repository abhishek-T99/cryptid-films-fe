import { useEffect, useState } from 'react'

/**
 * The floating return-to-top control.
 *
 * It appears only once there is enough page behind you for the trip back to
 * be worth a button — an always-on control at the top of a page offers to
 * undo a scroll that has not happened.
 *
 * It lives in the app shell rather than inside `<Footer>`: it is fixed to the
 * viewport, not to the footer, and the footer sets `overflow-hidden`. That
 * does not clip a fixed child today, but it would the moment anyone adds a
 * transform or a filter to that element — which is exactly the kind of
 * action-at-a-distance that makes a bug hard to find.
 */
const REVEAL_AFTER_PX = 600

export default function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Passive: this must never delay a scroll.
    const update = () => setVisible(window.scrollY > REVEAL_AFTER_PX)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  const toTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Honouring the preference matters more here than anywhere else on the
    // page: this is the one control whose whole job is to move the viewport.
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      // Hidden from the tab order as well as from the eye while it is not
      // offered — a control you cannot see but can still focus is a trap.
      //
      // Filled with the accent rather than tinted glass: on the near-black
      // footer a translucent dark button with a white/15 border had nothing
      // to separate it from the page behind it.
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`group fixed right-4 bottom-4 z-50 grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-accent bg-accent text-accent-ink shadow-[0_10px_30px_-8px_rgb(200_162_74_/_0.5)] transition-all duration-300 ease-smooth hover:shadow-[0_14px_38px_-8px_rgb(200_162_74_/_0.75)] motion-reduce:transition-none sm:right-6 sm:bottom-6 ${
        visible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
        className="h-[15px] w-[15px] transition-transform duration-300 ease-smooth group-hover:-translate-y-[3px] motion-reduce:transform-none"
      >
        <path
          d="M12 19V6M5.5 12.5L12 6l6.5 6.5"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}
