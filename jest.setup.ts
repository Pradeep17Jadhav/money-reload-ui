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

// jsdom ships no IntersectionObserver, which components that wait to be seen ask for on mount.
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

/*
 * The auth provider calls `useRouter()`/`usePathname()`, which throw outside a mounted App
 * Router. Page tests render the real provider, so give every test a stable stand-in router;
 * a test file that needs to assert on navigation still declares its own `jest.mock`.
 */
jest.mock("next/navigation", () => {
  const actual = jest.requireActual<typeof import("next/navigation")>("next/navigation");
  const router = {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
    prefetch: jest.fn(),
  };
  return {
    ...actual,
    useRouter: () => router,
    usePathname: () => "/",
    useSearchParams: () => new URLSearchParams(),
  };
});

// jsdom has no layout, so it leaves this out. uireload's dropdown scrolls to the chosen row.
Element.prototype.scrollIntoView ??= () => undefined;
