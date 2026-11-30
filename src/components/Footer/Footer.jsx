import SmartLink from '@/components/SmartLink'
import { useFooter } from '@/chrome/context'
import SocialIcon from './SocialIcon'

// Read once at module load rather than on every render: the value is stable
// for the life of the session, and calling Date() during render is impure.
const CURRENT_YEAR = new Date().getFullYear()

const COLUMN_TITLE =
  'mb-[1.1rem] text-[0.65rem] font-semibold tracking-[0.18em] text-dim uppercase'
const SHELL = 'relative mx-auto max-w-[1440px]'

export default function Footer() {
  // `brand` arrives in this payload too, so the footer no longer depends on
  // the navigation endpoint having resolved.
  const { brand, columns, legal, promo, social, socialTitle, studio } =
    useFooter()

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#08080a] px-4 sm:px-6 lg:px-10">
      {/* A low pool of warm light behind the invitation, so the footer reads
          as a destination rather than an afterthought. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[40%] right-[10%] left-[10%] h-[70vw] max-h-[760px] rounded-full bg-[radial-gradient(circle,rgb(200_162_74_/_0.11),transparent_62%)] blur-[70px]"
      />

      {/* Oversized invitation, the counterweight to the header's CTA. */}
      <section
        className={`${SHELL} pt-[clamp(4rem,10vw,7.5rem)] pb-[clamp(3rem,6vw,5rem)]`}
      >
        <p className="mb-5 text-[0.72rem] font-semibold tracking-[0.24em] text-accent uppercase">
          {promo.eyebrow}
        </p>
        <SmartLink
          href={promo.link.href}
          className="group inline-flex items-center gap-[clamp(1rem,3vw,2.5rem)] no-underline"
        >
          <span className="max-w-[18ch] text-[clamp(2rem,5.6vw,4.25rem)] leading-[1.04] font-semibold tracking-[-0.035em] transition-colors duration-500 ease-smooth group-hover:text-accent">
            {promo.title}
          </span>
          <span className="grid aspect-square w-[clamp(3rem,6vw,4.5rem)] shrink-0 place-items-center rounded-full border border-accent/45 text-accent transition duration-400 ease-smooth group-hover:translate-x-1.5 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink group-hover:shadow-[0_12px_34px_-10px_rgb(200_162_74_/_0.7)]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              className="h-[45%] w-[45%]"
            >
              <path
                d="M5 12h13M12.5 5.5L19 12l-6.5 6.5"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </SmartLink>
      </section>

      <div
        className={`${SHELL} grid grid-cols-1 gap-[clamp(2rem,5vw,4.5rem)] border-t border-white/[0.08] py-[clamp(2.5rem,5vw,4rem)] min-[701px]:grid-cols-2 min-[1101px]:grid-cols-[minmax(0,1.35fr)_minmax(0,2fr)_minmax(0,1.25fr)]`}
      >
        <div>
          <SmartLink
            href={brand.href}
            className="group inline-flex items-center gap-[0.7rem] text-[0.95rem] font-semibold tracking-[0.16em] text-ink uppercase no-underline"
          >
            <img
              src={brand.logo.src}
              alt={brand.logo.alt}
              width={brand.logo.width}
              height={brand.logo.height}
              className="h-[34px] w-[34px] rounded-[0.65rem] transition-transform duration-500 ease-smooth group-hover:-rotate-[24deg]"
            />
            <span>{studio.name}</span>
          </SmartLink>

          <p className="mt-5 max-w-[38ch] text-[0.85rem] leading-[1.65] text-muted">
            {studio.blurb}
          </p>

          <address className="mt-6 flex flex-col gap-[0.3rem] text-[0.82rem] text-faint not-italic">
            {studio.address.map((line) => (
              <span key={line}>{line}</span>
            ))}
            <a
              href={`mailto:${studio.email}`}
              className="w-fit text-muted no-underline transition-colors duration-200 ease-smooth hover:text-accent"
            >
              {studio.email}
            </a>
            <a
              href={`tel:${studio.phone.replace(/\s/g, '')}`}
              className="w-fit text-muted no-underline transition-colors duration-200 ease-smooth hover:text-accent"
            >
              {studio.phone}
            </a>
          </address>
        </div>

        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-[clamp(1.5rem,3vw,2.5rem)] max-[700px]:gap-y-8 max-[700px]:border-t max-[700px]:border-white/[0.08] max-[700px]:pt-8 min-[701px]:grid-cols-3"
        >
          {columns.map((column) => (
            <div key={column.id}>
              <h2 className={COLUMN_TITLE}>{column.title}</h2>
              <ul className="m-0 list-none p-0">
                {column.links.map((link) => (
                  <li key={link.id}>
                    <SmartLink
                      href={link.href}
                      className="inline-flex items-center gap-2 py-[0.38rem] text-[0.88rem] text-muted no-underline transition duration-200 ease-smooth hover:translate-x-[3px] hover:text-ink"
                    >
                      {link.label}
                      {link.badge && (
                        <span className="rounded-full border border-accent/40 px-[0.45rem] py-[0.12rem] text-[0.6rem] font-semibold tracking-[0.1em] text-accent uppercase">
                          {link.badge}
                        </span>
                      )}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="max-[1100px]:col-span-full max-[1100px]:border-t max-[1100px]:border-white/[0.08] max-[1100px]:pt-8">
          <h2 className={COLUMN_TITLE}>{socialTitle}</h2>

          <ul className="m-0 grid list-none grid-cols-2 gap-[0.35rem] p-0 min-[701px]:grid-cols-3 min-[1101px]:grid-cols-2">
            {social.map((item) => (
              <li key={item.id}>
                <SmartLink
                  href={item.href}
                  target="_blank"
                  // noreferrer alongside noopener: older browsers ignore the
                  // latter, and both close the window.opener hole.
                  rel="noopener noreferrer"
                  className="group flex items-center gap-[0.6rem] rounded-[0.6rem] border border-transparent px-[0.6rem] py-2 text-muted no-underline transition-colors duration-200 ease-smooth hover:border-accent/35 hover:bg-accent/[0.06] hover:text-accent"
                >
                  <SocialIcon
                    name={item.icon}
                    className="shrink-0 transition-transform duration-300 ease-smooth group-hover:scale-110"
                  />
                  <span className="flex min-w-0 flex-col leading-[1.3]">
                    <span className="text-[0.8rem] font-medium">{item.label}</span>
                    <span className="truncate text-[0.68rem] text-dim">
                      {item.handle}
                    </span>
                  </span>
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* `pe-16` reserves a lane for the floating back-to-top control, which
          is fixed to the viewport and therefore lands on this bar — the last
          thing on the page — once you scroll to the bottom. Without it the
          button sits on top of the final legal link. */}
      <div
        className={`${SHELL} flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-white/[0.08] pt-6 pb-8 pe-16 max-[700px]:justify-start`}
      >
        <p className="text-[0.78rem] text-dim">
          © {CURRENT_YEAR} {studio.name}. All rights reserved.
        </p>

        <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-[0.4rem] p-0">
          {legal.map((item) => (
            <li key={item.id}>
              <SmartLink
                href={item.href}
                className="text-[0.78rem] text-faint no-underline transition-colors duration-200 ease-smooth hover:text-ink"
              >
                {item.label}
              </SmartLink>
            </li>
          ))}
        </ul>

      </div>
    </footer>
  )
}
