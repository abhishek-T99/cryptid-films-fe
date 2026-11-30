import { useEffect, useState } from 'react'

import SmartLink from '@/components/SmartLink'
import { useNavigation } from '@/chrome/context'

/**
 * Narrow-viewport navigation.
 *
 * Hover has no touch equivalent, so the same data renders as accordions that
 * open on tap. Each section's trigger is a button and the panel it controls is
 * a plain list, which keeps it operable by keyboard and screen reader.
 */
export default function MobileMenu({ open, onClose }) {
  const { cta, menu } = useNavigation()
  const [expandedId, setExpandedId] = useState(null)
  const [wasOpen, setWasOpen] = useState(open)

  // Collapse the accordions once the drawer closes, so reopening it starts
  // from the top rather than wherever the last visit left off. Adjusting state
  // during render rather than in an effect — the drawer is not an external
  // system, and an effect here would cost a second render pass.
  if (wasOpen !== open) {
    setWasOpen(open)
    if (!open) setExpandedId(null)
  }

  // Stop the page behind the drawer from scrolling with it.
  useEffect(() => {
    if (!open) return undefined

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  return (
    <div
      // The visibility delay lets the slide-out finish before the drawer is
      // taken out of the layout.
      className={`fixed inset-0 z-99 min-[1101px]:hidden ${
        open
          ? 'visible [transition:visibility_0s]'
          : 'invisible [transition:visibility_0s_linear_0.45s]'
      }`}
      {...(open ? {} : { inert: true, 'aria-hidden': 'true' })}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close menu"
        onClick={onClose}
        className={`absolute inset-0 w-full cursor-default border-0 bg-[#050507]/60 backdrop-blur-[6px] transition-opacity duration-400 ease-smooth ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <nav
        id="mobile-menu"
        className={`absolute inset-y-0 right-0 w-[min(420px,100%)] overflow-y-auto border-s border-white/[0.08] bg-[#0e0e12] px-6 pt-[calc(66px+1.5rem)] pb-10 transition-transform duration-500 ease-smooth ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <ul className="m-0 list-none p-0">
          {menu.map((item) => {
            const isExpanded = expandedId === item.id
            return (
              <li
                key={item.id}
                className="border-t border-white/[0.06] first:border-t-0"
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={`drawer-section-${item.id}`}
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  className={`flex w-full cursor-pointer items-center justify-between border-0 bg-transparent px-1 py-[1.1rem] text-start text-[1.05rem] font-medium ${
                    isExpanded ? 'text-accent' : 'text-ink'
                  }`}
                >
                  <span>{item.label}</span>
                  <svg
                    viewBox="0 0 12 12"
                    aria-hidden="true"
                    className={`h-3 w-3 transition duration-300 ease-smooth ${
                      isExpanded ? 'rotate-[135deg] text-accent' : 'text-muted'
                    }`}
                  >
                    <path
                      d="M6 1v10M1 6h10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>

                <div
                  id={`drawer-section-${item.id}`}
                  className="px-1 pb-5"
                  {...(isExpanded ? {} : { hidden: true })}
                >
                  {item.groups.map((group) => (
                    <div key={group.id} className="mt-5 first:mt-0">
                      <p className="mb-2 text-[0.65rem] font-semibold tracking-[0.16em] text-dim uppercase">
                        {group.title}
                      </p>
                      <ul className="m-0 list-none p-0">
                        {group.links.map((link) => (
                          <li key={link.id}>
                            <SmartLink
                              href={link.href}
                              className="block py-2 text-[0.92rem] text-muted no-underline transition duration-200 ease-smooth hover:translate-x-[3px] hover:text-ink"
                            >
                              {link.label}
                            </SmartLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </li>
            )
          })}
        </ul>

        <SmartLink
          href={cta.href}
          className="group mt-6 inline-flex items-center justify-center gap-2 rounded-full border border-accent/50 px-[1.1rem] py-[0.9rem] text-[0.75rem] font-semibold tracking-[0.07em] text-accent uppercase no-underline transition-colors duration-300 ease-smooth hover:border-accent hover:bg-accent hover:text-accent-ink"
        >
          <span>{cta.label}</span>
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
        </SmartLink>
      </nav>
    </div>
  )
}
