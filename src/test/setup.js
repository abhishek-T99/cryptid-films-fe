import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Unmount between tests so a provider from one case cannot leak into the next.
afterEach(cleanup)

// jsdom implements neither of these, and both are read during render rather
// than behind a guard — without them any component that respects reduced
// motion or measures its own overflow throws on mount.
if (!window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

if (!window.ResizeObserver) {
  // jsdom lays nothing out, so every measurement is zero and the observer
  // never needs to fire — it only has to exist and be disconnectable.
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}
