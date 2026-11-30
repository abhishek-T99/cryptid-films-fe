import SmartLink from '@/components/SmartLink'
import { menu } from '@/data/navigation'

/**
 * 404 page.
 *
 * Copy is defined here rather than fetched: a missing page is exactly when the
 * API may also be unreachable, and an error page that depends on a request can
 * fail to render at all. The section list reuses `menu` because that is a
 * static import, not a fetch — so the labels stay in step with the header
 * without taking on a runtime dependency.
 */
export default function NotFound() {
  return (
    // overflow-hidden: the glow and the numeral's ghost both hang past the
    // edges, and without clipping they widen the document.
    <main
      id="main"
      className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 pt-32 pb-24 text-center sm:px-6 lg:px-10"
    >
      <div
        aria-hidden="true"
        className="glow-gold pointer-events-none absolute top-[8%] left-1/2 h-[50vw] max-h-[620px] w-[90vw] max-w-[1100px] -translate-x-1/2 rounded-full blur-[90px]"
      />

      <div className="relative flex w-full max-w-[1440px] flex-col items-center">
        {/* Decorative: the status is announced by the heading below, so the
            numeral is hidden from assistive tech rather than read as "404". */}
        <p aria-hidden="true" className="relative m-0 leading-[0.82]">
          {/* A soft double behind the numeral, so the gradient has something
              to lift off instead of floating on flat black. */}
          <span className="absolute inset-0 -z-10 text-[clamp(6.5rem,25vw,19rem)] font-bold tracking-[-0.055em] text-accent/15 blur-[42px]">
            404
          </span>
          <span className="text-gold-engraved relative block text-[clamp(6.5rem,25vw,19rem)] font-bold tracking-[-0.055em]">
            404
          </span>
        </p>

        <h1 className="mt-[clamp(1.25rem,3vw,2.25rem)] text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.03em]">
          Page not found
        </h1>

        <p className="mt-4 max-w-[48ch] text-[clamp(0.92rem,1.3vw,1.02rem)] leading-[1.7] text-muted">
          The page you requested doesn&rsquo;t exist. It may have been moved or
          removed, or the address may have been mistyped.
        </p>

        <SmartLink
          href="/"
          className="group mt-9 inline-flex items-center gap-2 rounded-full border border-accent bg-accent px-[1.6rem] py-[0.85rem] text-[0.78rem] font-semibold tracking-[0.07em] text-accent-ink uppercase transition-shadow duration-300 ease-smooth hover:shadow-[0_14px_36px_-10px_rgb(200_162_74_/_0.65)]"
        >
          Return to homepage
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
            className="h-[15px] w-[15px] transition-transform duration-300 ease-smooth group-hover:translate-x-1"
          >
            <path
              d="M5 12h13M12.5 5.5L19 12l-6.5 6.5"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </SmartLink>

        <nav
          aria-label="Main sections"
          className="mt-[clamp(2.5rem,5vw,3.5rem)]"
        >
          <ul className="m-0 flex list-none flex-wrap items-center justify-center gap-x-[1.1rem] gap-y-1 p-0 sm:gap-x-[1.4rem]">
            {menu.map((item) => (
              // The hairline separator is suppressed below `sm`, where the
              // list wraps onto several rows and the rules sit at odd places.
              <li
                key={item.id}
                className="relative sm:before:absolute sm:before:top-1/2 sm:before:-left-[0.7rem] sm:before:h-3 sm:before:w-px sm:before:-translate-y-1/2 sm:before:bg-white/15 sm:first:before:hidden"
              >
                <SmartLink
                  href={item.href}
                  className="inline-block py-[0.3rem] text-[0.84rem] text-muted no-underline transition-colors duration-200 ease-smooth hover:text-accent"
                >
                  {item.label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  )
}
