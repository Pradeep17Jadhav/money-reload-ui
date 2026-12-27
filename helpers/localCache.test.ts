import {
  forgetCached,
  getCached,
  setCached,
  setCacheOwner,
} from "@/helpers/localCache";

const storedKeys = () =>
  Object.keys(localStorage).filter((key) =>
    key.startsWith("moneyreload.cache."),
  );

describe("localCache", () => {
  beforeEach(() => {
    localStorage.clear();
    setCacheOwner(null);
  });

  afterEach(() => jest.useRealTimers());

  it("returns what the same user stored", () => {
    setCacheOwner("a");
    setCached("loans", [1]);
    setCacheOwner("a");

    expect(getCached("loans")).toEqual([1]);
  });

  it("keeps nothing while nobody is signed in", () => {
    setCached("loans", [1]);

    expect(getCached("loans")).toBeNull();
    expect(storedKeys()).toEqual([]);
  });

  it("removes everything on sign-out", () => {
    setCacheOwner("a");
    setCached("loans", [1]);
    setCacheOwner(null);

    expect(storedKeys()).toEqual([]);
    setCacheOwner("a");
    expect(getCached("loans")).toBeNull();
  });

  it("never shows one user's data to another", () => {
    setCacheOwner("a");
    setCached("loans", ["a's loan"]);
    const leftBehind = { ...localStorage };
    setCacheOwner("b");

    expect(getCached("loans")).toBeNull();
    expect(storedKeys()).toEqual([]);

    // Even if another tab still writes the first user's entry afterwards.
    Object.entries(leftBehind).forEach(([key, value]) =>
      localStorage.setItem(key, value as string),
    );
    expect(getCached("loans")).toBeNull();
  });

  it("drops a response that was asked for by the previous user", () => {
    setCacheOwner("b");
    setCached("loans", ["a's loan"], "a");

    expect(getCached("loans")).toBeNull();
  });

  it("removes entries written before the cache knew its user", () => {
    localStorage.setItem(
      "moneyreload.cache.loans",
      JSON.stringify({ value: [1], expiresAt: Date.now() + 60_000 }),
    );
    setCacheOwner("a");

    expect(getCached("loans")).toBeNull();
    expect(storedKeys()).toEqual([]);
  });

  it("outlives the stored copy for as long as the page is open", () => {
    jest.useFakeTimers();
    setCacheOwner("a");
    setCached("loans", [1]);
    jest.advanceTimersByTime(60 * 60 * 1000);

    expect(getCached("loans")).toEqual([1]);
  });

  it("shows a stored copy in a new window for a day, then removes it", () => {
    jest.useFakeTimers();
    const store = () => {
      setCacheOwner("a");
      setCached("loans", [1]);
      return { ...localStorage };
    };
    const openNewWindow = (stored: Record<string, string>) => {
      setCacheOwner(null);
      Object.entries(stored).forEach(([key, value]) => localStorage.setItem(key, value));
      setCacheOwner("a");
    };

    const stored = store();
    jest.advanceTimersByTime(23 * 60 * 60 * 1000);
    openNewWindow(stored);
    expect(getCached("loans")).toEqual([1]);

    jest.advanceTimersByTime(2 * 60 * 60 * 1000);
    openNewWindow(stored);
    expect(storedKeys()).toEqual([]);
  });

  it("forgets one entry", () => {
    setCacheOwner("a");
    setCached("loans", [1]);
    setCached("goals", [2]);
    forgetCached("loans");

    expect(getCached("loans")).toBeNull();
    expect(getCached("goals")).toEqual([2]);
  });
});
