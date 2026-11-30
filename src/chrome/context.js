import { createContext, use } from 'react'

import { brand, cta, menu } from '@/data/navigation'
import {
  columns,
  legal,
  promo,
  social,
  socialTitle,
  studio,
} from '@/data/footer'

/**
 * The frozen fallback and the context that carries it.
 *
 * Separate from ChromeProvider.jsx so that file exports only a component —
 * mixing components and plain values in one module breaks React Fast Refresh.
 *
 * The fallback mirrors the two API payloads exactly, so a component never has
 * to branch on whether it received live or bundled data. It is also why
 * `src/data/*.js` is not deleted: it is the offline copy that renders on the
 * first paint and survives a backend outage.
 */
export const FALLBACK_CHROME = Object.freeze({
  navigation: Object.freeze({ brand, cta, menu }),
  footer: Object.freeze({
    brand,
    promo,
    columns,
    social,
    socialTitle,
    studio,
    legal,
  }),
})

export const ChromeContext = createContext(FALLBACK_CHROME)

export function useNavigation() {
  return use(ChromeContext).navigation
}

export function useFooter() {
  return use(ChromeContext).footer
}
