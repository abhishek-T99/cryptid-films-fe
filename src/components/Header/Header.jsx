import { useCallback, useEffect, useRef, useState } from 'react'

import SmartLink from '@/components/SmartLink'
import { useNavigation } from '@/chrome/context'
import MegaPanel from './MegaPanel'
import MobileMenu from './MobileMenu'

// Long enough to cross the gap between a trigger and the panel below it
// without the menu flickering shut, short enough not to feel sticky.
const CLOSE_DELAY_MS = 140

const CTA_CLASS =
  'group items-center gap-2 rounded-full border border-accent/50 px-[1.1rem] py-[0.6rem] text-[0.75rem] font-semibold tracking-[0.07em] text-accent uppercase whitespace-nowrap no-underline transition-colors duration-300 ease-smooth hover:border-accent hover:bg-accent hover:text-accent-ink hover:shadow-[0_8px_26px_-8px_rgb(200_162_74_/_0.6)]'

export default function Header() {
  const { brand, cta, menu } = useNavigation()
  const [openId, setOpenId] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const navRef = useRef(null)
  const closeTimer = useRef(null)

  const open = useCallback((id) => {
    clearTimeout(closeTimer.current)
    setOpenId(id)
  }, [])

  const close = useCallback(() => {
    clearTimeout(closeTimer.current)
    setOpenId(null)
  }, [])

  const scheduleClose = useCallback(() => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpenId(null), CLOSE_DELAY_MS)
  }, [])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  // The bar is transparent over the hero and gains a background once the page
  // moves, so the logo and links stay legible against whatever scrolls under.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Pointer down rather than click, so the panel closes before the click lands
  // on whatever is underneath it.
  useEffect(() => {
    if (!openId) return undefined

    const onPointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) close()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [openId, close])

  const onKeyDown = (event) => {
    if (event.key === 'Escape' && openId) {
      close()
      // Return focus to the trigger the panel belongs to, or Escape would
      // strand keyboard users at the top of the document.
      navRef.current?.querySelector(`[data-trigger="${openId}"]`)?.focus()
    }
  }

  const activeItem = menu.find((item) => item.id === openId) ?? null
  const panelOpen = Boolean(openId)
  const settled = scrolled || panelOpen

  // The bar is ALWAYS glass — it sits over the hero, so a fully transparent
  // state would leave the nav labels on whatever still happens to be behind
  // them. Three levels, each for a reason:
  //
  //   menu open  most opaque, because a panel is hanging off it and the two
  //              should read as one surface
  //   at rest    enough tint to carry the labels over the hero
  //   scrolled   thinner still, so the page showing through reads as depth
  //              rather than as a lid
  //
  // The GAP between the last two is the effect; both move together when the
  // bar is made more transparent, or the scroll transition stops reading.
  const tint = panelOpen ? 'bg-bg/85' : scrolled ? 'bg-bg/20' : 'bg-bg/30'


  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-200 -translate-y-[200%] rounded-lg bg-accent px-4 py-[0.6rem] text-[0.8rem] font-semibold text-accent-ink no-underline transition-transform duration-200 focus-visible:translate-y-0"
      >
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-100 backdrop-blur-[18px] backdrop-saturate-[140%] transition-colors duration-400 ease-smooth ${tint}`}
      >
        <div className="relative mx-auto flex h-[var(--header-h)] max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 min-[1101px]:justify-start lg:px-10">
          <SmartLink
            href={brand.href}
            className="group inline-flex shrink-0 items-center gap-[0.7rem] rounded-xl text-ink no-underline"
          >
            <img
              src={brand.logo.src}
              alt={brand.logo.alt}
              width={brand.logo.width}
              height={brand.logo.height}
              className="h-11 w-11 rounded-[0.8rem] transition duration-500 ease-smooth min-[1101px]:h-[52px] min-[1101px]:w-[52px] group-hover:scale-105 group-hover:-rotate-[24deg] group-hover:drop-shadow-[0_0_14px_rgb(200_162_74_/_0.45)]"
            />
            <span className="flex flex-col text-[0.95rem] leading-[1.05] tracking-[0.18em] uppercase">
              <span className="font-semibold">{brand.name}</span>
              <span className="text-[0.68rem] font-normal tracking-[0.42em] text-ink-soft">
                {brand.suffix}
              </span>
            </span>
          </SmartLink>

          <div
            ref={navRef}
            onMouseLeave={scheduleClose}
            onKeyDown={onKeyDown}
            className="ms-auto hidden min-[1101px]:flex"
          >
            <ul className="m-0 flex list-none items-center gap-1 p-0">
              {menu.map((item) => {
                const isOpen = openId === item.id
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      data-trigger={item.id}
                      aria-expanded={isOpen}
                      aria-haspopup="true"
                      aria-controls="mega-panel"
                      onMouseEnter={() => open(item.id)}
                      onFocus={() => open(item.id)}
                      onClick={() => (isOpen ? close() : open(item.id))}
                      onKeyDown={(event) => {
                        if (event.key === 'ArrowDown') {
                          event.preventDefault()
                          open(item.id)
                          // Wait for the panel to render before reaching in.
                          requestAnimationFrame(() => {
                            navRef.current?.querySelector('[data-mega-link]')?.focus()
                          })
                        }
                      }}
                      className={`group relative inline-flex cursor-pointer items-center gap-[0.4rem] rounded-[0.6rem] px-[0.85rem] py-[0.6rem] text-[0.78rem] font-medium tracking-[0.1em] uppercase transition-colors duration-200 ease-smooth ${
                        isOpen ? 'text-ink' : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      {/* Underline grows from the centre on hover and stays
                          while the panel is open. */}
                      <span
                        className={`relative after:rule-underline after:absolute after:inset-x-0 after:-bottom-[0.4rem] after:h-px after:transition-transform after:duration-300 after:ease-smooth ${
                          isOpen
                            ? 'after:scale-x-100'
                            : 'after:scale-x-0 group-hover:after:scale-x-100'
                        }`}
                      >
                        {item.label}
                      </span>
                      <svg
                        viewBox="0 0 10 6"
                        aria-hidden="true"
                        className={`h-[6px] w-[9px] transition duration-300 ease-smooth ${
                          isOpen ? 'rotate-180 opacity-100' : 'opacity-55'
                        }`}
                      >
                        <path
                          d="M1 1l4 4 4-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </li>
                )
              })}
            </ul>

            <MegaPanel item={activeItem} onMouseEnter={() => open(openId)} />
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <SmartLink href={cta.href} className={`hidden min-[1101px]:inline-flex ${CTA_CLASS}`}>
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

            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((value) => !value)}
              className="cursor-pointer rounded-[0.6rem] p-2 text-ink min-[1101px]:hidden"
            >
              <span className="flex h-4 w-[22px] flex-col justify-center gap-[5px]">
                <span
                  className={`h-[1.5px] rounded-sm bg-current transition-transform duration-300 ease-smooth ${
                    mobileOpen ? 'translate-y-[6.5px] rotate-45' : ''
                  }`}
                />
                <span
                  className={`h-[1.5px] rounded-sm bg-current transition-opacity duration-200 ease-smooth ${
                    mobileOpen ? 'opacity-0' : ''
                  }`}
                />
                <span
                  className={`h-[1.5px] rounded-sm bg-current transition-transform duration-300 ease-smooth ${
                    mobileOpen ? '-translate-y-[6.5px] -rotate-45' : ''
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* A hairline that fades in with the background rather than snapping on. */}
        <span
          aria-hidden="true"
          className={`rule-glow absolute inset-x-0 bottom-0 h-px transition-opacity duration-400 ease-smooth ${
            settled ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  )
}
