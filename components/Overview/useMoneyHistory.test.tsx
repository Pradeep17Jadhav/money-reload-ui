import { renderHook, waitFor } from "@testing-library/react";
import { useAuth } from "@/contexts/authContext";
import { largestShares } from "./overviewHelpers";
import { monthsUpTo, UNLISTED_CARD_SPENDING, useMoneyHistory } from "./useMoneyHistory";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));

/*
 * What `/overview/money-history` returns for the same data as before: non-linked spending summed
 * by month and category (bills and "not required" left out, card spending that only a bill
 * shows under its own key), income per month, and the loan-linked row unresolved.
 */
const SERVER_HISTORY = {
  months: [
    { month: "2026-11", income: 0, expense: 300_00, byCategory: { travel: 300_00 } },
    {
      month: "2026-12",
      income: 9_000_00,
      expense: 550_00,
      byCategory: { food: 500_00, [UNLISTED_CARD_SPENDING]: 50_00 },
    },
  ],
  linked: [
    {
      id: "e",
      date: "2026-12-09",
      loanId: "loan-1",
      installmentType: null,
      installmentStatus: null,
    },
  ],
};

const answer = async (path: string) => {
  const { pathname, searchParams } = new URL(path, "http://api.test");
  switch (pathname) {
    case "/overview/money-history":
      expect(searchParams.get("month")).toBe("2026-12");
      expect(searchParams.get("count")).toBe("2");
      return SERVER_HISTORY;
    case "/loans":
      return {
        items: [
          {
            id: "loan-1",
            lender: "Bank",
            loanType: "home",
            emiAmount: 1_000_00,
            loanCalculationId: null,
          },
        ],
      };
    default:
      throw new Error(`Unexpected request: ${path}`);
  }
};

describe("useMoneyHistory", () => {
  beforeEach(() => {
    const authorisedRequest = jest.fn(answer);
    (useAuth as unknown as jest.Mock).mockReturnValue({ authorisedRequest });
  });

  it("adds the server sums to the instalments resolved from their loans", async () => {
    const { result } = renderHook(() => useMoneyHistory("2026-12", 2));
    expect(result.current.history).toBeNull();
    await waitFor(() => expect(result.current.history).not.toBeNull());

    expect(result.current.history).toEqual([
      { month: "2026-11", income: 0, expense: 300_00, byCategory: { travel: 300_00 } },
      {
        month: "2026-12",
        income: 9_000_00,
        expense: 1_550_00,
        byCategory: { food: 500_00, installment: 1_000_00, [UNLISTED_CARD_SPENDING]: 50_00 },
      },
    ]);
  });

  it("has no figures, rather than zeros, when the answer does not arrive", async () => {
    (useAuth as unknown as jest.Mock).mockReturnValue({
      authorisedRequest: jest.fn().mockRejectedValue(new Error("offline")),
    });
    const { result } = renderHook(() => useMoneyHistory("2026-12", 2));
    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current.history).toBeNull();
  });
});

it("counts months back over a new year", () => {
  expect(monthsUpTo("2027-02", 4)).toEqual(["2026-11", "2026-12", "2027-01", "2027-02"]);
});

it("puts the small shares together and keeps the total", () => {
  const parts = [5, 40, 0, 30, 10, 8, 7].map((value, index) => ({
    id: String(index),
    label: `Part ${index}`,
    value,
  }));
  const shares = largestShares(parts);

  expect(shares.map(({ label, value }) => [label, value])).toEqual([
    ["Part 1", 40],
    ["Part 3", 30],
    ["Part 4", 10],
    ["Part 5", 8],
    ["2 others", 12],
  ]);
});
