/**
 * Social glyphs, drawn to one geometric spec — 24px box, 1.6 stroke,
 * currentColor — so the row reads as a single icon set rather than six
 * mismatched brand assets.
 *
 * These are deliberately simplified stand-ins. Before launch, swap them for
 * each platform's official mark: most brand guidelines require the real
 * artwork, and several forbid redrawing it.
 *
 * An unrecognised `name` renders nothing rather than an empty box.
 */

const GLYPHS = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.2" cy="6.8" r="1.15" fill="currentColor" stroke="none" />
    </>
  ),
  youtube: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="4.5" />
      <path d="M10.2 9.3l5.4 2.7-5.4 2.7z" fill="currentColor" stroke="none" />
    </>
  ),
  vimeo: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M8 9.2l4 6.4 4-6.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  letterboxd: (
    // Less overlap than the real mark uses: at 18px the three circles merge
    // into one blob otherwise.
    <>
      <circle cx="6.6" cy="12" r="3.8" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17.4" cy="12" r="3.8" />
    </>
  ),
  linkedin: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M7.6 10.6v6.1" strokeLinecap="round" />
      <circle cx="7.6" cy="7.6" r="1.05" fill="currentColor" stroke="none" />
      <path
        d="M11.4 16.7v-6.1M11.4 13.3a2.6 2.6 0 0 1 5.2 0v3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  x: (
    <>
      <path d="M4.4 4.4l15.2 15.2M19.6 4.4L4.4 19.6" strokeLinecap="round" />
    </>
  ),
}

export default function SocialIcon({ name, className }) {
  const glyph = GLYPHS[name]
  if (!glyph) return null

  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {glyph}
    </svg>
  )
}
