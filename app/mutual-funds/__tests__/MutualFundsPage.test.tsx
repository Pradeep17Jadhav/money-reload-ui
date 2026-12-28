import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAuth } from "@/contexts/authContext";
import MutualFundsPage from "@/app/mutual-funds/MutualFundsPage";
import { formatPaise } from "@/helpers/money";
import { getFundPortfolio } from "@/services/finance/mutualFunds";
import type {
  FundHolding,
  FundPortfolioSummary,
} from "@/types/MutualFundTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/services/finance/mutualFunds", () => ({
  getFundPortfolio: jest.fn(),
  importFundHoldings: jest.fn(),
}));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));

const mockPortfolio = getFundPortfolio as jest.Mock;

const fund = (
  id: string,
  name: string,
  figures: Partial<FundHolding["figures"]>,
): FundHolding => ({
  id,
  schemeCode: "122639",
  name,
  category: "Equity Scheme - Flexi Cap Fund",
  amc: "Test AMC",
  taxClass: "equity",
  taxClassOverride: null,
  notes: null,
  purchases: [],
  redemptions: [],
  dividends: [],
  nav: {
    nav: 80.1234,
    navDate: "2026-12-15",
    previousNav: 80,
    fetchedAt: "2026-12-16T05:00:00.000Z",
  },
  figures: {
    units: 100,
    redeemedUnits: 0,
    invested: 500_000,
    averageNav: 50,
    nav: 80.1234,
    currentValue: 801_234,
    pnl: 301_234,
    pnlPercent: 60.25,
    navChange: 0.1234,
    dayChangePercent: 0.15,
    totalDayChange: 1_234,
    daysHeld: 400,
    realisedPnl: 0,
    dividends: 0,
    totalReturn: 301_234,
    xirrPercent: 18.4,
    cagrPercent: 15,
    ...figures,
  },
  deletedAt: null,
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: "2025-01-01T00:00:00.000Z",
});

const summary: FundPortfolioSummary = {
  holdingsCount: 1,
  closedCount: 1,
  pricedCount: 1,
  unpricedCount: 0,
  invested: 500_000,
  pricedInvested: 500_000,
  currentValue: 801_234,
  pnl: 301_234,
  pnlPercent: 60.25,
  dayChange: 1_234,
  dayChangePercent: 0.15,
  advancers: 1,
  decliners: 0,
  unchanged: 0,
  gainsToday: 1_234,
  lossesToday: 0,
  topGainers: [],
  topLosers: [],
  topProfits: [],
  topLosses: [],
  realisedPnl: 10_000,
  dividends: 0,
  totalReturn: 311_234,
  xirrPercent: 18.4,
  navAsOf: "2026-12-16T05:00:00.000Z",
  prices: {
    fetchedAt: "2026-12-16T05:00:00.000Z",
    refresh: { allowed: false, nextAllowedAt: "2026-12-16T06:00:00.000Z" },
  },
  byCategory: [
    {
      category: "Equity",
      invested: 500_000,
      currentValue: 801_234,
      weightPercent: 100,
    },
  ],
};

beforeEach(() => {
  (useAuth as unknown as jest.Mock).mockReturnValue({
    authorisedRequest: jest.fn(),
  });
});

afterEach(() => jest.clearAllMocks());

describe("MutualFundsPage", () => {
  it("shows totals, held funds, the category split and redeemed funds on request", async () => {
    mockPortfolio.mockResolvedValue({
      items: [
        fund("a", "Flexi Cap Fund - Direct Growth", {}),
        fund("b", "Old Liquid Fund", { units: 0, currentValue: 0 }),
      ],
      summary,
    });
    render(<MutualFundsPage />);

    expect(await screen.findByTestId("stocks-current-value")).toHaveTextContent(
      formatPaise(801_234),
    );
    expect(screen.getByTestId("stocks-hero")).toHaveTextContent("NAVs as of");
    expect(screen.getByTestId("funds-table")).toHaveTextContent(
      "Flexi Cap Fund",
    );
    expect(screen.getByTestId("funds-table")).not.toHaveTextContent(
      "Old Liquid",
    );
    expect(screen.getByTestId("funds-by-category")).toHaveTextContent("Equity");

    await userEvent.click(
      screen.getByRole("button", { name: "Show 1 redeemed fund" }),
    );
    expect(screen.getByTestId("funds-table")).toHaveTextContent("Old Liquid");
  });

  it("still shows the page when a saved answer predates the price status", async () => {
    // A portfolio cached before `summary.prices` existed must not crash the page.
    const { prices: _prices, ...oldSummary } = summary;
    mockPortfolio.mockResolvedValue({
      items: [fund("a", "Flexi Cap Fund - Direct Growth", {})],
      summary: oldSummary,
    });
    render(<MutualFundsPage />);

    expect(await screen.findByTestId("funds-table")).toHaveTextContent(
      "Flexi Cap Fund",
    );
    expect(screen.queryByTestId("price-refresh-next")).toBeNull();
  });

  it("invites the user to add a fund when there are none", async () => {
    mockPortfolio.mockResolvedValue({
      items: [],
      summary: { ...summary, holdingsCount: 0, byCategory: [] },
    });
    render(<MutualFundsPage />);
    expect(await screen.findByTestId("funds-empty")).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /add fund/i })[0],
    ).toHaveAttribute("href", "/mutual-funds/new");
  });
});
