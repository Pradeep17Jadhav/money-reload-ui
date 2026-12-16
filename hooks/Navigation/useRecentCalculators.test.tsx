import { act, renderHook } from "@testing-library/react";
import {
  MAX_RECENT_CALCULATORS,
  RECENT_CALCULATORS_KEY,
  recordRecentCalculator,
  useRecentCalculators,
} from "./useRecentCalculators";

describe("recent calculators", () => {
  beforeEach(() => window.localStorage.clear());

  it("keeps the newest first, without duplicates, up to the limit", () => {
    const { result } = renderHook(() => useRecentCalculators());

    act(() => {
      recordRecentCalculator("/sip-calculator");
      recordRecentCalculator("/ppf-calculator");
      recordRecentCalculator("/sip-calculator");
    });
    expect(result.current).toEqual(["/sip-calculator", "/ppf-calculator"]);

    act(() => {
      ["/gst-calculator", "/hra-calculator", "/epf-calculator", "/nps-calculator"].forEach(
        recordRecentCalculator,
      );
    });
    expect(result.current).toHaveLength(MAX_RECENT_CALCULATORS);
    expect(result.current[0]).toBe("/nps-calculator");
  });

  it("ignores pages that are not calculators", () => {
    recordRecentCalculator("/expenses");
    recordRecentCalculator(null);
    expect(window.localStorage.getItem(RECENT_CALCULATORS_KEY)).toBeNull();
  });

  it("survives corrupt storage", () => {
    window.localStorage.setItem(RECENT_CALCULATORS_KEY, "{not json");
    const { result } = renderHook(() => useRecentCalculators());
    expect(result.current).toEqual([]);
  });
});
