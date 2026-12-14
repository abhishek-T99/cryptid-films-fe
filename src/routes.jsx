import { Route, Routes } from 'react-router-dom'

import { MOVIE_ROUTE_QUERIES } from '@/data/movieRoutes'
import ContactForm from '@/pages/ContactForm'
import ContactIndex from '@/pages/ContactIndex'
import Home from '@/pages/Home'
import MovieDetail from '@/pages/MovieDetail'
import MoviesIndex from '@/pages/MoviesIndex'
import NotFound from '@/pages/NotFound'
import PageView from '@/pages/PageView'
import PersonDetail from '@/pages/PersonDetail'
import ServiceDetail from '@/pages/ServiceDetail'
import ServicesIndex from '@/pages/ServicesIndex'
import TeamIndex from '@/pages/TeamIndex'
import VisitStudio from '@/pages/VisitStudio'

/**
 * The 39 routes, and which endpoint owns each.
 *
 *   19  pages     GET /api/pages/?path=…      live now
 *    9  films     GET /api/movies/            live now
 *    8  services  GET /api/services/          live now
 *    2  contact   GET /api/contact/desks/     live now
 *    1  people    GET /api/people/{slug}/     live now
 *
 * ──────────────────────────────────────────────────────────────────────────
 * ROUTE ORDERING RULE — the one thing in this file that will bite.
 *
 * The eight reserved segments under /movies are filtered VIEWS of the film
 * catalogue, not film slugs. They must be declared BEFORE `/movies/:slug`,
 * or "features" matches the slug route and the catalogue is never queried.
 * Same for `/services/facilities`, which is a page alias, ahead of
 * `/services/:slug`, and for `/about/team`, which is a real roster index
 * rather than a prose page, ahead of `/about/:slug`.
 *
 * React Router v7 ranks static segments above dynamic ones, so this is belt
 * and braces rather than the only defence — but the order is also how a
 * reader learns which segments are reserved, so it stays explicit.
 * ──────────────────────────────────────────────────────────────────────────
 */

// Derived from the route-to-query table rather than retyped, so a route added
// there cannot be forgotten here. Mirrors pages/models.py
// RESERVED_MOVIE_SEGMENTS, which rejects a Page or a Movie slug colliding with
// one of these.
const RESERVED_MOVIE_ROUTES = Object.keys(MOVIE_ROUTE_QUERIES).filter(
  (path) => path !== '/movies',
)

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      {/* --- pages: section roots and prose ------------------------------ */}
      <Route path="/about" element={<PageView />} />
      {/* A hub, not a page: it lists the four desks from
          /api/contact/desks/. Still pages-owned, still no new route. */}
      <Route path="/contact" element={<ContactIndex />} />

      {/* --- the roster: index BEFORE /about/:slug -----------------------
          /about/team is a collection with its own component, not a prose
          page, so it is declared ahead of the catch-all that would
          otherwise render it as one. Third instance of the ordering rule
          above, after the movie segments and /services/facilities. ------ */}
      <Route path="/about/team" element={<TeamIndex />} />
      <Route path="/about/team/:slug" element={<PersonDetail />} />

      <Route path="/about/:slug" element={<PageView />} />
      <Route path="/legal/:slug" element={<PageView />} />
      <Route path="/contact/submissions" element={<PageView />} />
      {/* Its own component, not PageView: it renders a map and reads
          /api/studio/ as well as its page copy. No new route — this
          path already existed and is still pages-owned. */}
      <Route path="/contact/visit" element={<VisitStudio />} />

      {/* --- films: the eight reserved segments FIRST --------------------
          Each is a filtered VIEW of the catalogue, not a film slug. Declared
          ahead of /movies/:slug so "features" never resolves as a slug. --- */}
      <Route path="/movies" element={<MoviesIndex />} />
      {RESERVED_MOVIE_ROUTES.map((path) => (
        <Route key={path} path={path} element={<MoviesIndex />} />
      ))}
      <Route path="/movies/:slug" element={<MovieDetail />} />

      {/* --- services: the page ALIAS first ------------------------------
          /services/facilities is a Page aliasing /about/facilities, not a
          service offering. Declared ahead of /services/:slug. ------------ */}
      <Route path="/services" element={<ServicesIndex />} />
      <Route path="/services/facilities" element={<PageView />} />
      <Route path="/services/:slug" element={<ServiceDetail />} />

      {/* --- contact: the two form desks --------------------------------- */}
      <Route path="/contact/enquiry" element={<ContactForm desk="enquiry" />} />
      <Route path="/contact/press" element={<ContactForm desk="press" />} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
