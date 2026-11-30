import { Link } from 'react-router-dom'

/**
 * A link that knows whether it is leaving the app.
 *
 * Every href in the navigation and footer arrives from the API, so a
 * component cannot know at author time whether it is routing internally
 * ("/about/story"), opening another site ("https://instagram.com/"), or
 * triggering the mail client ("mailto:", "tel:"). Hardcoding `<a>` makes every
 * nav click a full document reload — which refetches the chrome, drops the
 * React tree and defeats the router entirely.
 *
 * Internal paths route client-side; everything else stays a plain anchor.
 * The rendered markup is identical either way, so styling is unaffected.
 */
export default function SmartLink({ href, children, ...rest }) {
  const isInternal = typeof href === 'string' && href.startsWith('/')

  if (isInternal) {
    return (
      <Link to={href} {...rest}>
        {children}
      </Link>
    )
  }

  return (
    <a href={href} {...rest}>
      {children}
    </a>
  )
}
