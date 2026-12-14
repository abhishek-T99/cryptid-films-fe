import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

/**
 * Where the studio is, on a dark map.
 *
 * Leaflet with OpenStreetMap tiles rather than a Google embed: a Google map
 * is light-themed and would sit in this page like a lit window in a dark
 * room, and it sets tracking cookies on every visitor — which the rest of
 * this site deliberately avoids (self-hosted fonts, youtube-nocookie embeds).
 *
 * THE TILES ARE DARKENED IN CSS, not fetched dark. CARTO's dark basemap now
 * demands an API key, and every other ready-made dark style wants one too.
 * Inverting standard OSM tiles and rotating the hue back gets a dark map
 * from the one source that is genuinely keyless, at the cost of slightly
 * unusual colours for parks and water. The marker is drawn OUTSIDE the
 * filtered layer so it keeps the real accent colour.
 *
 * The marker is drawn with a divIcon rather than Leaflet's default PNG pin.
 * That is not only cosmetic: Leaflet's default icon resolves its image by
 * URL relative to the CSS, which breaks under Vite's asset hashing and is
 * the single most common Leaflet-in-Vite bug. A CSS marker has no URL to
 * get wrong, and it can carry the site's accent colour.
 *
 * Renders nothing without coordinates. A pin in the wrong place is worse
 * than no map.
 */
export default function StudioMap({ latitude, longitude, zoom = 15, label }) {
  const holder = useRef(null)
  const map = useRef(null)

  useEffect(() => {
    if (!holder.current || latitude == null || longitude == null) return undefined

    const lat = Number(latitude)
    const lng = Number(longitude)
    if (Number.isNaN(lat) || Number.isNaN(lng)) return undefined

    const instance = L.map(holder.current, {
      center: [lat, lng],
      zoom,
      // A map inside a page should not swallow the page's scroll. Ctrl+wheel
      // still zooms, and the +/- control is always there.
      scrollWheelZoom: false,
      attributionControl: true,
    })
    map.current = instance

    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      // Attribution is a licence condition for OSM data, not decoration.
      // Do not remove it.
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    })
    tiles.addTo(instance)

    // Darken the tiles themselves. Applied to the tile pane only, so the
    // marker, controls and attribution keep their own colours.
    const tilePane = instance.getPane('tilePane')
    if (tilePane) {
      tilePane.style.filter =
        'invert(1) hue-rotate(180deg) brightness(0.92) contrast(0.9) saturate(0.7)'
    }

    const marker = L.divIcon({
      className: '',
      html:
        '<span style="display:block;width:18px;height:18px;border-radius:9999px;' +
        'background:var(--color-accent);' +
        // Derived from the token, not a hard-coded copy of it: CLAUDE.md
        // forbids raw colour values in components, and a literal here would
        // silently stop matching if the accent token ever changed.
        'box-shadow:0 0 0 6px color-mix(in srgb, var(--color-accent) 25%, transparent),' +
        '0 0 0 12px color-mix(in srgb, var(--color-accent) 12%, transparent);"></span>',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    })
    L.marker([lat, lng], { icon: marker, title: label, alt: label ?? 'Studio location' })
      .addTo(instance)

    // The container is sized by CSS, and Leaflet measures it on creation —
    // which is too early if the page is still laying out. One nudge on the
    // next frame avoids the half-rendered grey tiles.
    const raf = requestAnimationFrame(() => instance.invalidateSize())

    return () => {
      cancelAnimationFrame(raf)
      instance.remove()
      map.current = null
    }
  }, [latitude, longitude, zoom, label])

  if (latitude == null || longitude == null) return null

  return (
    <div
      ref={holder}
      data-testid="studio-map"
      role="img"
      aria-label={
        label ? `Map showing ${label}` : 'Map showing the studio location'
      }
      className="h-[clamp(300px,45vh,520px)] w-full overflow-hidden rounded-[0.9rem] border border-white/[0.07] bg-surface"
    />
  )
}
