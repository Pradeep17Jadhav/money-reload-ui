import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAuth } from "@/contexts/authContext";
import StocksPage from "@/app/stocks/StocksPage";
import { formatPaise } from "@/helpers/money";
import { getMarketIndices, getStockPortfolio } from "@/services/finance/stocks";
import type { PortfolioSummary, StockHolding } from "@/types/StockTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/services/finance/stocks", () => ({
  getStockPortfolio: jest.fn(),
  getMarketIndices: jest.fn(),
  getStockTrends: jest.fn().mockResolvedValue({
    items: [{ id: "tcs", closes: [11_000, 12_000] }],
  }),
  importStockHoldings: jest.fn(),
}));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));
const mockUseAuth = useAuth as unknown as jest.Mock;
const mockPortfolio = getStockPortfolio as jest.Mock;
const mockIndices = getMarketIndices as jest.Mock;

const holding = (
  symbol: string,
  figures: Partial<StockHolding["figures"]>,
): StockHolding => ({
  id: symbol.toLowerCase(),
  symbol,
  exchange: "NSE",
  name: `${symbol} Ltd`,
  notes: null,
  lots: [],
  sales: [],
  dividends: [],
  quote: null,
  figures: {
    quantity: 10,
    soldQuantity: 0,
    realisedPnl: 0,
    dividends: 0,
    totalReturn: 20_000,
    xirrPercent: 15.5,
    invested: 100_000,
    averagePrice: 10_000,
    lastPrice: 12_000,
    previousClose: 11_000,
    currentValue: 120_000,
    pnl: 20_000,
    pnlPercent: 20,
    dayChange: 1_000,
    dayChangePercent: 9.09,
    totalDayChange: 10_000,
    dayChangeOnInvestmentPercent: 10,
    daysHeld: 400,
    cagrPercent: 18.1,
    ...figures,
  },
  deletedAt: null,
  createdAt: "",
  updatedAt: "",
});

const summary: PortfolioSummary = {
  holdingsCount: 2,
  pricedCount: 2,
  unpricedCount: 0,
  invested: 300_000,
  pricedInvested: 300_000,
  currentValue: 330_000,
  pnl: 30_000,
  pnlPercent: 10,
  dayChange: 5_000,
  dayChangePercent: 1.54,
  advancers: 1,
  decliners: 1,
  unchanged: 0,
  gainsToday: 10_000,
  lossesToday: 5_000,
  topGainers: [],
  topLosers: [],
  topProfits: [],
  topLosses: [],
  closedCount: 0,
  realisedPnl: 0,
  dividends: 0,
  totalReturn: 30_000,
  xirrPercent: 12.3,
  quotesAsOf: "2026-12-16T05:00:00.000Z",
  prices: {
    fetchedAt: "2026-12-16T05:00:00.000Z",
    refresh: { allowed: false, nextAllowedAt: "2026-12-16T06:00:00.000Z" },
  },
};

beforeEach(() => {
  mockUseAuth.mockReturnValue({ authorisedRequest: jest.fn() });
  mockIndices.mockResolvedValue({
    items: [
      {
        symbol: "NIFTY 50",
        name: "NIFTY 50",
        lastPrice: 2_590_060,
        previousClose: 2_592_180,
        change: -2_120,
        changePercent: -0.08,
        marketTime: null,
        fetchedAt: "2026-12-16T05:00:00.000Z",
      },
    ],
  });
});

afterEach(() => jest.clearAllMocks());

describe("StocksPage", () => {
  it("shows the totals, the index strip and a sortable holdings table", async () => {
    mockPortfolio.mockResolvedValue({
      items: [
        holding("TCS", {}),
        holding("INFY", {
          invested: 200_000,
          currentValue: 210_000,
          pnl: 10_000,
          totalDayChange: -5_000,
          dayChangePercent: -2.3,
        }),
      ],
      summary,
    });

    render(<StocksPage />);

    expect(await screen.findByTestId("stocks-current-value")).toHaveTextContent(
      formatPaise(330_000),
    );
    expect(screen.getByTestId("index-strip")).toHaveTextContent("NIFTY 50");

    // A holding with stored closes gets a trend line.
    expect(
      await screen.findByLabelText(/TCS price over six months/),
    ).toBeInTheDocument();

    // Default sort is current value, highest first.
    const symbols = () =>
      screen
        .getAllByTestId("holding-row")
        .map((row) => within(row).getByRole("rowheader").textContent);
    expect(symbols()[0]).toContain("INFY");

    await userEvent.click(screen.getByRole("button", { name: "Stock" }));
    expect(symbols()[0]).toContain("INFY");
    await userEvent.click(screen.getByRole("button", { name: /^P&L$/ }));
    expect(symbols()[0]).toContain("TCS");
  });

  it("switches to today's insights", async () => {
    mockPortfolio.mockResolvedValue({ items: [holding("TCS", {})], summary });
    render(<StocksPage />);
    await screen.findByTestId("holdings-table");

    await userEvent.click(screen.getByRole("tab", { name: "Today" }));
    expect(screen.getByTestId("money-flow")).toHaveTextContent(
      formatPaise(10_000),
    );
    expect(screen.getByTestId("advance-decline")).toHaveTextContent("1 up");
    expect(screen.getByTestId("day-heatmap")).toHaveTextContent("TCS");
  });

  it("invites the user to add a stock when the portfolio is empty", async () => {
    mockPortfolio.mockResolvedValue({
      items: [],
      summary: { ...summary, holdingsCount: 0 },
    });
    render(<StocksPage />);
    expect(await screen.findByTestId("stocks-empty")).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /add stock/i })[0],
    ).toHaveAttribute("href", "/stocks/new");
  });
});
