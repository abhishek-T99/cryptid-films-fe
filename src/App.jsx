import { BrowserRouter } from 'react-router-dom'

import { ChromeProvider } from '@/chrome/ChromeProvider'
import BackToTop from '@/components/BackToTop'
import Footer from '@/components/Footer/Footer'
import Header from '@/components/Header/Header'
import ScrollToTop from '@/components/ScrollToTop'
import AppRoutes from '@/routes'

/**
 * Application shell: the chrome every page shares, wrapped around the router.
 *
 * Until M3 this switched on `window.location.pathname` read at module scope.
 * That stand-in is gone — `src/routes.jsx` owns the route table now, including
 * the ordering rule that keeps `/movies/features` from matching
 * `/movies/:slug`.
 *
 * ChromeProvider sits OUTSIDE the router so the navigation and footer are
 * fetched once per session rather than on every route change.
 */
export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ChromeProvider>
        <Header />
        <AppRoutes />
        <Footer />
        <BackToTop />
      </ChromeProvider>
    </BrowserRouter>
  )
}
