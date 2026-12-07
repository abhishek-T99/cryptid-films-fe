# Cryptid Films — Frontend

The Cryptid Films studio website. React + Vite, talking to the Django API in
[`cryptid-films-be`](https://github.com/abhishek-T99/cryptid-films-be).

| | |
|---|---|
| Node | 20.19+ / 22.12+ (Vite 8 requirement) |
| React | 19 |
| Vite | 8 |
| Language | JavaScript (JSX) |
| Styling | [Tailwind CSS](https://tailwindcss.com) 4 |
| Linter | [oxlint](https://oxc.rs/docs/guide/usage/linter) |

## Getting started

```bash
git clone git@github.com:abhishek-T99/cryptid-films-fe.git
cd cryptid-films-fe

npm install
cp .env.example .env

npm run dev
```

The site comes up on <http://localhost:5173>. Start the backend too — the
landing page reports whether it can reach the API, which is the quickest way
to confirm both halves are wired together.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot module replacement |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm test` | Run the test suite once (Vitest) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run lint` | Lint with oxlint |
| `npm run lint:fix` | Lint and apply the fixable ones |
| `npm run sync:chrome` | Regenerate `src/data/*.js` from a running API |

## Layout

```
public/            Served as-is, copied to the build root
scripts/
  sync-chrome.mjs        Regenerate src/data/*.js from a running API
  dump-chrome-contract.mjs  Snapshot the payload shapes for the backend gate
src/
  chrome/
    ChromeProvider.jsx   Fetches navigation + footer once at mount
    context.js           The context and the frozen fallback
  components/
    Header/          Fixed bar, shared mega panel, mobile drawer
    Footer/          Invitation, link columns, social links
    home/
      HeroCarousel.jsx  Full-bleed crossfading reel
      FilmRail.jsx      One horizontal, scroll-snapped row of films
    BackToTop.jsx    Floating return-to-top control, revealed on scroll
    ScrollToTop.jsx  Puts a newly opened page at the top
    SmartLink.jsx    Routes internal hrefs, leaves external ones alone
  pages/             One component per route group
  data/              GENERATED fallback payloads + the movie route table
  lib/api.js         fetch wrapper — all backend calls go through this
  routes.jsx         The 39-route table and the ordering rule
  App.jsx            Shell: router + chrome + page
  index.css          Tailwind import, design tokens, custom utilities
  main.jsx           Entry point
index.html         Vite's entry; the <title> and meta tags live here
vite.config.js     Plugins, the @ alias, dev proxy, build options
vitest.config.js   Test runner (jsdom, @ alias, setup file)
```

### Routing

`src/routes.jsx` owns all 39 routes. **The ordering rule there is
load-bearing**: the eight reserved segments under `/movies` — `features`,
`shorts`, `documentaries`, `series`, `now-showing`, `in-production`,
`development`, `archive` — are filtered VIEWS of the catalogue, not film
slugs, so they are declared before `/movies/:slug`. `/services/facilities` is
a page alias and comes before `/services/:slug` for the same reason.

The backend enforces the same reservation from its side: a Page or a Movie
slug that would collide with one of those segments is rejected on save.

### Scroll position on navigation

The browser only resets scroll on a real page load. Client-side routing swaps
the DOM under a scrolled window, so following a footer link left you partway
down the next page — or at its foot, if the new page was tall enough.
`ScrollToTop` handles it, and distinguishes three cases:

| | behaviour |
|---|---|
| `PUSH` / `REPLACE` | top of the page, **instantly** — a navigation that animates a scroll reads as lag |
| `POP` (back/forward) | left alone; the browser's own restoration is already correct |
| `#hash` | scroll to the target, falling back to the top if it is not there |

It runs in `useLayoutEffect`, so the move happens before paint rather than
showing the new page for one frame at the old offset.

**`body` sets `overflow-anchor: none`, and that is load-bearing.** Scroll
anchoring exists to stop content loading *above* you from shifting what you
are reading — useful on a feed, harmful here. On Back, Chrome restored the
right offset (900) while the page was still its short loading placeholder;
the data then landed, the document grew 2122 → 5575, and anchoring pushed
the scroll down by exactly the height gained, to 4352. Nothing on this site
streams content in above the viewport, so anchoring has nothing left to fix
here.

### Site chrome comes from the API

`ChromeProvider` fetches `/api/navigation/` and `/api/footer/` once at mount
and renders the header and footer from context. `src/data/navigation.js` and
`footer.js` remain as a **frozen fallback** — they render on first paint and
survive a backend outage, which is why they are not deleted.

They are GENERATED. Regenerate against a running backend, and let CI fail on
drift:

```bash
npm run sync:chrome && git diff --exit-code src/data/navigation.js src/data/footer.js
```

`@` is aliased to `src/`, so imports stay flat:

```js
import { api } from '@/lib/api'
```

## The homepage

One request. `Home.jsx` calls `GET /api/home/` and renders both halves from
the same payload — fetching per row would spend the first second drawing
empty boxes for data the server already had in hand. The page reserves the
hero's height before the response lands, so nothing jumps when it arrives.

### HeroCarousel

Every slide stays **mounted** and is crossfaded rather than swapped, so the
browser never re-decodes an image mid-transition — the incoming frame is
already painted when the fade starts. Inactive slides are `aria-hidden` and
`inert`, so neither a screen reader nor the Tab key visits a slide nobody can
see. The slow `scale-105` drift on the active slide is a Ken Burns move; it
keeps a still from reading as a dead screen.

Autoplay pauses while the pointer is over the reel, while anything inside it
has focus, and while the tab is hidden — an unseen carousel advancing is
wasted work and a surprise when you come back. The one timer restarts on
every index change, so a manual advance resets the dwell rather than cutting
it short. Under `prefers-reduced-motion` it neither advances nor drifts, and
the arrows and progress bars still work, so nothing becomes unreachable.

Progress bars rather than dots: they show how many slides there are *and* how
long this one has left.

### FilmRail

Native overflow scrolling with `scroll-snap`, not a JS-driven track — the
trackpad, touch, shift-wheel and keyboard all work for free, the scrollbar
reflects reality, and there is no layout to recompute on resize. The arrows
only call `scrollBy`; they are a convenience over the native behaviour, not a
replacement for it, and they hide when there is nothing to scroll to in that
direction so they never promise motion that will not happen. Edge gradients
mark a card sliced by the viewport as "more over here" rather than as a
broken layout.

A rail with no films renders nothing rather than a titled empty strip.

### Placeholder art

`public/backdrop-*.svg` are 21:9 hero stills; `public/*poster*.svg` are 2:3
card art. **They are drawn at the ratio they are used at**, because
`object-cover` crops the difference away — a wide backdrop dropped into a
portrait card keeps a tall slice of its middle and loses the rest.

The two sets compose differently, and deliberately. Backdrops keep their
subject in the **upper two-thirds**, because the hero's bottom third sits under
the copy gradient. Posters are seen whole in a card, so they use the full
frame — the portrait ratio is what gives a trunk, a stair or a receding track
somewhere to run.

### Back to top

A circular control fixed to the lower-right corner, revealed once you are
600px down — an always-on button at the top of a page offers to undo a scroll
that has not happened. While hidden it is `aria-hidden` **and** `tabIndex=-1`,
so it leaves the accessibility tree and the tab order together; a control you
cannot see but can still focus is a trap.

It carries the accent fill, the same treatment as the primary CTA. A
translucent dark button with a `white/15` border had nothing to separate it
from the near-black footer — measured at the page bottom it now sits at
8.3:1 against the page and 7.8:1 arrow-on-fill, where 3:1 is the floor for a
non-text UI shape.

It lives in the app shell, not inside `<Footer>`. It is fixed to the viewport
rather than to the footer, and the footer sets `overflow-hidden` — harmless
for a fixed child today, but it would clip the moment anyone adds a transform
or filter to that element.

The footer's bottom bar carries `pe-16` to reserve a lane for it. The button
is fixed, so scrolling to the end of the page lands it on that bar — the last
thing in the document — and without the padding it sits on top of the final
legal link. **The two are coupled: widening the button means widening that
padding.**

## Styling

Tailwind CSS 4, via `@tailwindcss/vite`. There is no `tailwind.config.js` —
v4 is configured in CSS, and `src/index.css` is the whole of it.

### Typography

Inter, self-hosted via `@fontsource-variable/inter` and named in `--font-sans`
as `'Inter Variable'` — the family name that package registers.

The brief was "the font Netflix uses". That is **Netflix Sans**, drawn by
Dalton Maag with Netflix's in-house team (2017-2023), and Netflix keeps it
under exclusive licence — it is not sold or redistributed, and the "free
Netflix Sans" download sites are hosting pirated copies. Inter is the closest
freely-licensable match: the same screen-first grotesque with a tall x-height
and a Thin-to-Black range. (Netflix set its brand in **Gotham** before 2018,
which *is* licensable, from Hoefler&Co, commercially.)

It is self-hosted rather than linked from Google Fonts for the reason the
backend serves its Swagger UI assets from the project rather than a CDN: no
third-party request on every page load, and nothing to break if that third
party goes down. The package ships one variable file per subset with
`unicode-range`, so a Latin page downloads exactly one file.

**The `opsz` build, not the default `wght` one.** It carries Inter's optical-
size axis alongside the 100-900 weights, so display type is cut tighter and
small type opens up — from the same file, with no classes to remember, since
`font-optical-sizing: auto` is already the CSS initial value. 73 kB latin
against 47 kB, paid once.

### The weight ladder

`font-semibold` used to be the whole system — 43 of them, carrying a 5rem
hero title and a 0.55rem status label alike. A variable font with nine weights
makes that a choice rather than a constraint:

| Tier | Weight | Where |
|---|---|---|
| Display | `font-extrabold` 800 | the hero headline, and only that |
| Page & section | `font-bold` 700 | every page `h1`, section and rail `h2` |
| Object | `font-semibold` 600 | card titles, nav links, small caps labels |
| Body | `font-medium` 500 / normal | running copy |

Display sizes also carry tighter tracking (`-0.045em` on the hero), because
letterspacing that reads right at 1rem is loose at 5rem.

**Before this the stack named `'Inter'` and nothing ever loaded it**, so every
page silently rendered in the system UI face. If you change the family, change
it in the `@theme` block and nowhere else.

**Design tokens live in the `@theme` block** and become real utilities, so the
palette has one source of truth:

| Token | Utilities |
|---|---|
| `--color-bg`, `--color-surface`, `--color-panel` | `bg-bg`, `bg-surface`, … |
| `--color-ink`, `--color-muted`, `--color-dim`, `--color-faint` | `text-ink`, `text-muted`, … |
| `--color-ink-soft` | `text-ink-soft` — for text on an **unknown** backdrop |
| `--color-accent`, `--color-accent-ink` | `bg-accent`, `text-accent`, … |

`--color-ink-soft` exists for one situation: text painted over whatever
happens to be behind it. The header is translucent, so the nav labels sit on
the hero still rather than on a known surface — in `text-muted` they measured
**2.67:1** against the hero, below the 4.5:1 minimum, while reading fine at
6.12:1 once scrolled onto the solid header. The lighter token clears both
(5.05:1 and 11.57:1) without flattening the hierarchy: the open item stays
full `text-ink` and keeps its accent underline.
| `--color-ok`, `--color-warn`, `--color-error` | status colours |
| `--ease-smooth` | `ease-smooth` — the project's one easing curve |

So `text-accent` rather than a hex code, and changing the gold in one place
changes it everywhere. **No component should contain a raw colour value.**

A short list of `@utility` rules at the bottom of `index.css` covers the few
effects utilities can't express — multi-layer gradients, and gradients clipped
to glyphs (`text-gold-engraved`, `rule-glow`, `surface-panel`, `glow-gold`).
Keep that list short: if something can be utilities in the markup, it should
be.

Everything else is utilities in the JSX. There are no component stylesheets,
and new components shouldn't add any.

## Talking to the backend

Every request goes through `src/lib/api.js`, which prefixes `/api` and sends
session cookies:

```js
import { api, ApiError } from '@/lib/api'

const films = await api.get('/movies/')          // paginated: use .results
const page = await api.get('/pages/?path=/about/story')
await api.post('/contact/enquiry/', { name, email, message, consent: true })
```

Failures throw an `ApiError` carrying `status` and the parsed `data`. When the
body was not JSON at all — a proxy error page, a gateway timeout — it also
carries `body` with the raw text, so the failure surfaces as an `ApiError`
rather than a `SyntaxError` that bypasses every handler.

**`/api/movies/` is the only paginated endpoint.** Everything else returns a
flat object deliberately, so `.results` is unwrapped at that one call site.

### CSRF

The backend authenticates with Django sessions, so unsafe methods need a CSRF
token. This is handled for you: `/api/navigation/` and `/api/health/` both
seed the `csrftoken` cookie, `ChromeProvider` fetches navigation on mount, and
`api.js` echoes the token back in the `X-CSRFToken` header on every non-`GET`
request.

That works while the API is same-site from the browser's point of view — true
through the dev proxy, and in production with the API on a subdomain of the
site and `DJANGO_COOKIE_DOMAIN` set on the backend.

**The contact form does not depend on it.** Its primary protection is a signed
submission token minted by `GET /api/contact/desks/` and echoed back in the
POST body. That is origin-independent by design, so the write path stays
defensible even if the site moves to a different registrable domain and cookie
CSRF stops working entirely.

`VITE_API_BASE_URL` decides where those requests land:

- **Left empty** (the development default) paths stay relative and Vite's dev
  proxy forwards `/api` to `VITE_DEV_PROXY_TARGET`. The browser sees one
  origin, so CORS never comes up.
- **Set to an absolute URL** (`https://api.cryptidfilms.com`) requests go
  straight to that host. The deployed frontend's origin then has to appear in
  the backend's `DJANGO_CORS_ALLOWED_ORIGINS`.

The dev server uses `strictPort`, so it fails rather than quietly moving to
another port — a silent move would land it on an origin the backend's CORS
list doesn't allow. If 5173 is taken, change `VITE_PORT` **and** add the new
origin to the backend's `.env`.

## Environment variables

Copy `.env.example` to `.env` and edit. `.env` is git-ignored; `.env.example`
is committed and lists every variable — add new ones to it.

| Variable | Notes |
|---|---|
| `VITE_API_BASE_URL` | Empty in development, absolute API URL for deployed builds |
| `VITE_DEV_PROXY_TARGET` | Where the dev proxy forwards `/api`; `npm run dev` only |
| `VITE_PORT` | Dev server port; must match the backend's CORS list |

Only `VITE_`-prefixed variables reach the browser, and **everything exposed
this way is readable in the shipped bundle**. Never put a secret or private
API key in `.env` — anything confidential belongs on the backend.

## Building

```bash
npm run build     # → dist/
npm run preview   # check the build before shipping it
```

`preview` serves on port 4173 and does **not** use the dev proxy — that is
`server.proxy`, which only `npm run dev` reads. So previewing with an empty
`VITE_API_BASE_URL` shows "API unreachable", which is expected rather than a
broken build. To exercise the API against a preview build, set
`VITE_API_BASE_URL=http://127.0.0.1:8000`, rebuild, and add
`http://localhost:4173` to the backend's `DJANGO_CORS_ALLOWED_ORIGINS`.

`dist/` is static — any static host or CDN will serve it. Because the app is a
single-page build, point the host's fallback at `index.html` so client-side
routes resolve on a hard refresh.

That fallback is also what makes the 404 page reachable: without it an unknown
path never reaches React and the host shows its own error page instead. Serve
`index.html` for unknown paths — ideally with a 404 status, so the page the
user sees and the status crawlers get agree.

Build-time variables are baked in, so set `VITE_API_BASE_URL` in the
deployment environment *before* running `npm run build`, not after.

## Next steps

All 39 routes render from the API. Still open, and deliberately so:

- **Markdown rendering.** `Page.body` and `ServiceOffering.body` are Markdown
  and currently render as plain text. `react-markdown` (raw HTML disabled) is
  the intended fix; the backend never stores HTML, so no sanitiser is needed.
- **Data fetching/caching.** Each page component owns its own `useEffect`.
  That is fine at this size; TanStack Query would earn its place once pages
  start sharing queries.
- **Test coverage.** `ChromeProvider`, `HeroCarousel`, `FilmRail`,
  `BackToTop` and `ScrollToTop` are covered. The route components have no
  tests yet.
- **Real content.** Page bodies, service copy and the film catalogue are
  placeholder data seeded by the backend's `seed_*` commands.
