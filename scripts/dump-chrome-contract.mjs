/**
 * Dump the shipped chrome data modules to JSON.
 *
 * The output is committed into the BACKEND as the frozen contract the
 * /api/navigation/ and /api/footer/ payloads are gated against. It lives in
 * one repo so one CI job can check it, with no cross-checkout.
 *
 * Re-run and re-commit ONLY when the contract is intentionally changing:
 *   node scripts/dump-chrome-contract.mjs > ../cryptid-films-be/core/fixtures/chrome_contract.json
 */
import { brand, cta, menu } from '../src/data/navigation.js'
import {
  columns,
  legal,
  promo,
  social,
  socialTitle,
  studio,
} from '../src/data/footer.js'

// `brand` is additive in the footer payload on purpose: Footer.jsx imports it
// from the navigation module today, and duplicating four fields removes a
// cross-endpoint render dependency. A JS destructure ignores the extra key.
const contract = {
  navigation: { brand, cta, menu },
  footer: { brand, promo, columns, social, socialTitle, studio, legal },
}

process.stdout.write(JSON.stringify(contract, null, 2) + '\n')
