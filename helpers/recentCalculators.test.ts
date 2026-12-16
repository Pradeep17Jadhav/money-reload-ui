import {
  MAX_RECENT_CALCULATORS,
  RECENT_CALCULATORS_KEY,
  readRecentCalculators,
  rememberCalculator,
} from "./recentCalculators";

describe("recent calculators", () => {
  beforeEach(() => window.localStorage.clear());

  it("starts empty and remembers the newest first, without duplicates", () => {
    expect(readRecentCalculators()).toEqual([]);
    rememberCalculator("/sip-calculator");
    rememberCalculator("/ppf-calculator");
    rememberCalculator("/sip-calculator");
    expect(readRecentCalculators()).toEqual([
      "/sip-calculator",
      "/ppf-calculator",
    ]);
  });

  it("keeps only the most recent few", () => {
    for (let index = 0; index < MAX_RECENT_CALCULATORS + 2; index += 1) {
      rememberCalculator(`/tool-${index}`);
    }
    expect(readRecentCalculators()).toHaveLength(MAX_RECENT_CALCULATORS);
    expect(readRecentCalculators()[0]).toBe(
      `/tool-${MAX_RECENT_CALCULATORS + 1}`,
    );
  });

  it("ignores corrupt storage", () => {
    window.localStorage.setItem(RECENT_CALCULATORS_KEY, "{not json");
    expect(readRecentCalculators()).toEqual([]);
    window.localStorage.setItem(
      RECENT_CALCULATORS_KEY,
      JSON.stringify([1, "/fd-calculator"]),
    );
    expect(readRecentCalculators()).toEqual(["/fd-calculator"]);
  });
});
