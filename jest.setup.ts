import { TextDecoder, TextEncoder } from "node:util";
import "@testing-library/jest-dom";

// jsdom does not expose the encoding globals, which the password byte-length
// rule needs in order to mirror the server's 72-byte cap.
if (typeof globalThis.TextEncoder === "undefined") {
  globalThis.TextEncoder = TextEncoder as typeof globalThis.TextEncoder;
}

if (typeof globalThis.TextDecoder === "undefined") {
  globalThis.TextDecoder = TextDecoder as typeof globalThis.TextDecoder;
}

// framer-motion's `whileInView` (used throughout the landing page) observes its
// target on mount. jsdom ships no IntersectionObserver, so the observer throws
// during React's commit and the whole page render fails with an AggregateError.
if (typeof globalThis.IntersectionObserver === "undefined") {
  globalThis.IntersectionObserver = class implements IntersectionObserver {
    readonly root = null;
    readonly rootMargin = "";
    readonly thresholds: ReadonlyArray<number> = [];
    disconnect() {}
    observe() {}
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
    unobserve() {}
  } as unknown as typeof IntersectionObserver;
}
