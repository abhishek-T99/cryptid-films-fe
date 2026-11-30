/**
 * The dropdown surface shared by every top-level menu.
 *
 * One panel rather than one per trigger: it stays put and its contents swap,
 * so the panel can never overflow the viewport at the right-hand end of the
 * bar, and moving between menus reads as a single surface rather than four
 * separate ones opening and closing.
 */
import SmartLink from '@/components/SmartLink'

export default function MegaPanel({ item, onMouseEnter }) {
  return (
    <div
      id="mega-panel"
      // The visibility delay is what lets the fade-out finish before the panel
      // is taken out of the layout; Tailwind has no utility for a compound
      // transition like that, so it is set as one arbitrary property.
      className={`absolute top-[calc(100%-6px)] right-4 z-10 origin-top-right sm:right-6 lg:right-10 ${
        item
          ? 'visible scale-100 translate-y-0 opacity-100 [transition:opacity_0.28s_var(--ease-smooth),transform_0.34s_var(--ease-smooth),visibility_0s]'
          : 'pointer-events-none invisible -translate-y-2.5 scale-[0.985] opacity-0 [transition:opacity_0.28s_var(--ease-smooth),transform_0.34s_var(--ease-smooth),visibility_0s_linear_0.34s]'
      }`}
      // Hidden from assistive tech and taken out of the tab order while
      // closed; the CSS transition still runs because it stays mounted.
      {...(item ? {} : { inert: true, 'aria-hidden': 'true' })}
      onMouseEnter={onMouseEnter}
    >
      {/* Sized by its contents, so a one-column menu doesn't stretch its links
          across a panel built for three. */}
      <div className="surface-panel relative w-max max-w-[calc(100vw-2rem)] rounded-[1.25rem] border border-white/[0.09] p-7 shadow-[0_2px_0_rgb(255_255_255_/_0.04)_inset,0_32px_70px_-18px_rgb(0_0_0_/_0.85)] backdrop-blur-[28px] backdrop-saturate-150 sm:max-w-[calc(100vw-3rem)] lg:max-w-[calc(100vw-5rem)]">
        {/* A lit edge along the top of the panel, echoing the header hairline. */}
        <span
          aria-hidden="true"
          className="rule-accent absolute top-0 right-6 left-6 h-px"
        />

        {item && (
          // Keyed so switching menus replays the content transition.
          <div
            key={item.id}
            className={`grid gap-9 motion-safe:animate-mega-in ${
              item.featured
                ? 'grid-cols-[minmax(0,180px)_auto_minmax(0,232px)]'
                : 'grid-cols-[minmax(0,190px)_auto]'
            }`}
          >
            <div className="flex flex-col items-start gap-[0.6rem] border-r border-white/[0.07] pr-9">
              <p className="text-[1.05rem] font-semibold tracking-[-0.01em]">
                {item.label}
              </p>
              <p className="text-[0.82rem] leading-normal text-muted">
                {item.description}
              </p>
              <SmartLink
                href={item.href}
                className="group mt-auto inline-flex items-center gap-[0.4rem] pt-3 text-[0.75rem] font-medium tracking-[0.08em] text-accent uppercase no-underline"
              >
                View all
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
            </div>

            <div className="flex gap-9">
              {item.groups.map((group) => (
                // Fixed width so columns line up across menus rather than
                // sizing to their longest label, which would make the panel
                // jump as you move along the bar.
                <div key={group.id} className="w-[198px]">
                  <p className="mb-3 pl-3 text-[0.65rem] font-semibold tracking-[0.16em] text-dim uppercase">
                    {group.title}
                  </p>
                  <ul className="m-0 flex list-none flex-col gap-[0.15rem] p-0">
                    {group.links.map((link) => (
                      <li key={link.id}>
                        <SmartLink
                          href={link.href}
                          data-mega-link
                          className="group block rounded-[0.6rem] px-3 py-2 text-ink no-underline transition duration-200 ease-smooth hover:translate-x-[3px] hover:bg-white/[0.055]"
                        >
                          <span className="block text-[0.86rem] font-medium transition-colors duration-200 ease-smooth group-hover:text-accent">
                            {link.label}
                          </span>
                          <span className="mt-[0.1rem] block text-[0.72rem] leading-[1.4] text-faint">
                            {link.description}
                          </span>
                        </SmartLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {item.featured && (
              <SmartLink
                href={item.featured.href}
                className="group flex w-[190px] shrink-0 flex-col gap-3 rounded-[0.9rem] border border-white/[0.07] bg-white/[0.025] p-[0.6rem] text-ink no-underline transition-colors duration-300 ease-smooth hover:border-accent/40 hover:bg-accent/[0.06]"
              >
                <span className="aspect-[2/3] overflow-hidden rounded-[0.55rem] bg-surface">
                  <img
                    src={item.featured.image.src}
                    alt={item.featured.image.alt}
                    loading="lazy"
                    width="400"
                    height="600"
                    className="h-full w-full object-cover transition-transform duration-600 ease-smooth group-hover:scale-105"
                  />
                </span>
                <span className="flex flex-col gap-[0.2rem] px-[0.35rem] pb-[0.35rem]">
                  <span className="text-[0.62rem] font-semibold tracking-[0.16em] text-accent uppercase">
                    {item.featured.eyebrow}
                  </span>
                  <span className="text-[0.92rem] font-semibold">
                    {item.featured.title}
                  </span>
                  <span className="text-[0.72rem] text-faint">
                    {item.featured.meta}
                  </span>
                </span>
              </SmartLink>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
