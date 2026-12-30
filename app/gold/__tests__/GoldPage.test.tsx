import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GoldPage from "@/app/gold/GoldPage";
import { useAuth } from "@/contexts/authContext";
import type { GoldPortfolio, GoldTotals } from "@/types/GoldTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));

const request = jest.fn();

const totals: GoldTotals = {
  items: 1,
  grams: 10,
  fineGrams: 9.16,
  cost: 11_140_000,
  worth: 12_824_000,
  gain: 1_684_000,
  gainPercent: 15.12,
  charges: 1_140_000,
};
const portfolio: GoldPortfolio = {
  prices: {
    fetchedAt: "2026-12-29T05:00:00.000Z",
    refresh: { allowed: true, nextAllowedAt: null },
  } as GoldPortfolio["prices"],
  rate: {
    perGram: 1_400_000,
    ownRate: null,
    ownDutyPercent: null,
    dutyPercent: 15,
    usualDutyPercent: 15,
    market: {
      usdPerOunce: 4_200,
      rupeesPerUsd: 90,
      beforeDuty: 1_217_391,
      perGram: 1_400_000,
      previousPerGram: 1_390_000,
    },
  },
  summary: totals,
  kinds: [{ ...totals, kind: "ornament" }],
  items: [
    {
      id: "g1",
      kind: "ornament",
      name: "Chain",
      gramsEach: 10,
      pieces: 1,
      fineness: 916,
      marking: "hallmark",
      purchaseDate: "2024-01-05",
      ratePaid: 1_000_000,
      makingChargePercent: 8,
      gstPercent: 3,
      makingGstPercent: 5,
      otherCharges: 0,
      amountPaid: null,
      notes: null,
      figures: { ...totals, bill: null, replacement: null },
    },
  ],
};
const history = {
  range: "1y",
  points: [
    { date: "2026-12-22", perGram: 1_350_000 },
    { date: "2026-12-29", perGram: 1_400_000 },
  ],
};
/** The page and its charts read from two paths. */
const answer = (page: GoldPortfolio, past: object = history) =>
  request.mockImplementation((path: string) =>
    Promise.resolve(path.startsWith("/gold/history") ? past : page),
  );
const written = () => {
  const [path, options] = request.mock.calls.find(([, sent]) => sent?.method) ?? [];
  return { path, ...options };
};

beforeEach(() => {
  jest.clearAllMocks();
  answer(portfolio);
  (useAuth as jest.Mock).mockReturnValue({ isSignedIn: true, authorisedRequest: request });
});

describe("GoldPage", () => {
  it("shows the worth, the item, and how the rate is made up", async () => {
    render(<GoldPage />);
    expect(await screen.findByTestId("gold-hero")).toHaveTextContent("₹1,28,240.00");
    expect(screen.getByTestId("gold-card")).toHaveTextContent("22K");
    const rate = screen.getByTestId("gold-rate");
    expect(rate).toHaveTextContent("₹14,420.00 with GST");
    expect(rate).toHaveTextContent("Import duty, 15%");
    expect(written().method).toBeUndefined();
  });

  it("asks for the first price by itself, once", async () => {
    answer({ ...portfolio, prices: { ...portfolio.prices, fetchedAt: null } });
    render(<GoldPage />);
    await waitFor(() => expect(written().path).toBe("/gold/refresh"));
    expect(request.mock.calls.filter(([path]) => path === "/gold/refresh")).toHaveLength(1);
  });

  it("asks once for past prices when none are stored", async () => {
    answer(portfolio, { ...history, points: [] });
    render(<GoldPage />);
    expect(await screen.findByText(/No past prices yet/)).toBeInTheDocument();
    await waitFor(() => expect(written().path).toBe("/gold/refresh"));
    // The charts read again after it, and find none again.
    await waitFor(() =>
      expect(
        request.mock.calls.filter(([path]) => path.startsWith("/gold/history")).length,
      ).toBeGreaterThan(1),
    );
    expect(request.mock.calls.filter(([path]) => path === "/gold/refresh")).toHaveLength(1);
  });

  it("draws the price by purity, and each item or all together", async () => {
    const user = userEvent.setup();
    const [chain] = portfolio.items;
    answer({ ...portfolio, items: [chain, { ...chain, id: "g2", name: "Coin", fineness: 999 }] });
    render(<GoldPage />);
    const price = within(await screen.findByTestId("gold-price-chart"));
    expect(await price.findByRole("button", { name: /22K/ })).toBeInTheDocument();
    expect(price.getByRole("button", { name: /24K/ })).toBeInTheDocument();
    const worth = within(screen.getByTestId("gold-worth-chart"));
    expect(worth.getByRole("button", { name: /Chain/ })).toBeInTheDocument();
    await user.click(worth.getByRole("tab", { name: "Together" }));
    expect(await worth.findByRole("button", { name: /Paid/ })).toBeInTheDocument();
    expect(screen.getByTestId("gold-gain-chart")).toBeInTheDocument();
  });

  it("adds an ornament with the usual 8% making charge", async () => {
    const user = userEvent.setup();
    render(<GoldPage />);
    await user.click(await screen.findByRole("button", { name: "Add gold" }));
    const dialog = within(await screen.findByTestId("gold-dialog"));
    await user.type(dialog.getByTestId("gold-name"), "Ring");
    await user.type(dialog.getByTestId("gold-grams"), "5");
    await user.type(dialog.getByTestId("gold-ratePaid"), "10000");
    // 50,000 + 4,000 making + 1,500 and 200 GST.
    expect(dialog.getByTestId("gold-preview")).toHaveTextContent("₹55,700.00");
    await user.click(dialog.getByRole("button", { name: "Add gold" }));

    await waitFor(() => expect(written()).toMatchObject({ path: "/gold", method: "POST" }));
    expect(written().body).toMatchObject({
      kind: "ornament",
      name: "Ring",
      grams: 5,
      fineness: 916,
      marking: "hallmark",
      ratePaid: 1_000_000,
      makingChargePercent: 8,
      gstPercent: 3,
    });
  });

  it("takes the user's own rate, and an empty field goes back to the market", async () => {
    const user = userEvent.setup();
    render(<GoldPage />);
    await user.click(await screen.findByRole("button", { name: "Set your rate" }));
    const dialog = within(await screen.findByTestId("gold-rate-dialog"));
    await user.type(dialog.getByTestId("gold-own-rate"), "14250");
    await user.click(dialog.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(written().path).toBe("/gold/settings"));
    expect(written().body).toEqual({ ownRate: 1_425_000, ownDutyPercent: null });
  });
});
