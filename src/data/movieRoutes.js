/**
 * Route-to-query mapping for the film catalogue.
 *
 * Nine React routes, one API endpoint. The backend exposes the catalogue as
 * three INDEPENDENT axes rather than one status enum, so a film can be in
 * production and in cinemas at once; this table is the frontend's half of
 * that contract and the only place the mapping lives.
 *
 * `film_format`, not `format`: DRF reserves `format` for content negotiation,
 * so `?format=feature` 404s before the view runs. See films/views.py.
 *
 * Kept out of the component file so that module exports only a component —
 * mixing the two breaks React Fast Refresh.
 */
export const MOVIE_ROUTE_QUERIES = {
  '/movies': {},
  '/movies/features': { film_format: 'feature' },
  '/movies/shorts': { film_format: 'short' },
  '/movies/documentaries': { film_format: 'documentary' },
  '/movies/series': { film_format: 'series' },
  '/movies/development': { stage: 'development' },
  '/movies/in-production': { stage: 'in_production' },
  '/movies/now-showing': { now_showing: 'true' },
  // Not a filter: the same set as /movies, ordered by year.
  '/movies/archive': { ordering: '-release_year' },
}

export const MOVIE_ROUTE_HEADINGS = {
  '/movies': 'Our Movies',
  '/movies/features': 'Feature Films',
  '/movies/shorts': 'Short Films',
  '/movies/documentaries': 'Documentaries',
  '/movies/series': 'Episodic & Series',
  '/movies/development': 'In Development',
  '/movies/in-production': 'In Production',
  '/movies/now-showing': 'Now Showing',
  '/movies/archive': 'Full Archive',
}
