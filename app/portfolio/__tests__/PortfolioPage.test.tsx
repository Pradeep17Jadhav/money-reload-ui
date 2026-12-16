import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAuth } from "@/contexts/authContext";
import PortfolioPage from "@/app/portfolio/PortfolioPage";
import { formatPaise } from "@/helpers/money";
import { compareWithBenchmark, gainsYearToCsv } from "@/sdk/finance/portfolio";
import {
  getCapitalGains,
  getPortfolioHistory,
  getPortfolioOverview,
} from "@/services/finance/portfolio";
import type { CapitalGainsYear } from "@/types/PortfolioTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/services/finance/portfolio", () => ({
  getPortfolioOverview: jest.fn(),
  getCapitalGains: jest.fn(),
  getPortfolioHistory: jest.fn(),
}));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("recharts", () => {
  const Stub = ({ children }: { children?: React.ReactNode }) => (
    <div>{children}</div>
  );
  return new Proxy({}, { get: () => Stub });
});

const zero = { gain: 0, proceeds: 0, cost: 0 };
const year: CapitalGainsYear = {
  fy: 2025,
  label: "FY 2025-26",
  equity: {
    shortTerm: zero,
    longTerm: { gain: 400_000, proceeds: 1_400_000, cost: 1_000_000 },
    tax: {
      shortTermRatePercent: 20,
      longTermRatePercent: 12.5,
      exemption: 12_500_000,
      setOff: 0,
      taxableShortTerm: 0,
      taxableLongTerm: 0,
      exemptionLeft: 12_100_000,
      estimatedTax: 0,
    },
  },
  other: { shortTerm: zero, longTerm: zero },
  entries: [
    {
      kind: "stock",
      holdingId: "h1",
      code: "RELIANCE",
      name: "Reliance, Industries",
      assetClass: "equity",
      buyDate: "2023-01-02",
      sellDate: "2025-06-02",
      quantity: 10,
      cost: 1_000_000,
      proceeds: 1_400_000,
      gain: 400_000,
      longTerm: true,
    },
  ],
};

const termGain = { invested: 0, currentValue: 0, gain: 0 };

beforeEach(() => {
  (useAuth as unknown as jest.Mock).mockReturnValue({
    authorisedRequest: jest.fn(),
  });
  (getPortfolioOverview as jest.Mock).mockResolvedValue({
    invested: 2_000_000,
    currentValue: 3_500_000,
    pnl: 1_500_000,
    pnlPercent: 75,
    unpricedHoldings: 0,
    xirrPercent: 14.2,
    byAsset: [
      {
        key: "Funds · Equity",
        label: "Funds · Equity",
        invested: 1_000_000,
        currentValue: 2_000_000,
        weightPercent: 57.14,
      },
      {
        key: "Stocks",
        label: "Stocks",
        invested: 1_000_000,
        currentValue: 1_500_000,
        weightPercent: 42.86,
      },
    ],
    byHolding: [],
  });
  (getCapitalGains as jest.Mock).mockResolvedValue({
    years: [year],
    currentYear: { fy: 2026, label: "FY 2026-27", exemptionLeft: 12_500_000 },
    unrealised: {
      equity: {
        shortTerm: termGain,
        longTerm: {
          invested: 2_000_000,
          currentValue: 3_500_000,
          gain: 1_500_000,
        },
      },
      other: { shortTerm: termGain, longTerm: termGain },
      unpricedHoldings: 0,
    },
  });
  (getPortfolioHistory as jest.Mock).mockImplementation(
    (_request: unknown, range: string) =>
      Promise.resolve({
        range,
        benchmark: "NIFTY 50",
        missing: [],
        points: [
          {
            date: "2025-06-02",
            value: 1_200_000,
            invested: 1_000_000,
            benchmark: 1_200_000,
          },
          {
            date: "2025-06-03",
            value: 1_950_000,
            invested: 1_600_000,
            benchmark: 1_920_000,
          },
        ],
      }),
  );
});

afterEach(() => jest.clearAllMocks());

describe("PortfolioPage", () => {
  it("shows overview, allocation, benchmark comparison and capital gains", async () => {
    render(<PortfolioPage />);
    expect(await screen.findByTestId("portfolio-value")).toHaveTextContent(
      formatPaise(3_500_000),
    );
    expect(screen.getByTestId("allocation-by-asset")).toHaveTextContent(
      "Funds · Equity",
    );
    expect(await screen.findByTestId("benchmark-compare")).toHaveTextContent(
      formatPaise(350_000),
    );
    expect(screen.getByTestId("capital-gains")).toHaveTextContent("FY 2025-26");
    expect(screen.getByTestId("gains-tax-2025")).toHaveTextContent(
      formatPaise(0),
    );

    await userEvent.click(screen.getByRole("tab", { name: "3Y" }));
    expect(getPortfolioHistory).toHaveBeenLastCalledWith(
      expect.any(Function),
      "3y",
    );
  });
});

describe("portfolio helpers", () => {
  it("compares gains with the benchmark and writes a gains CSV", () => {
    expect(
      compareWithBenchmark([
        { date: "2025-01-01", value: 150, invested: 100, benchmark: 130 },
      ]),
    ).toEqual({ portfolio: 50, benchmark: 30 });
    expect(compareWithBenchmark([])).toBeNull();
    const csv = gainsYearToCsv(year).split("\r\n");
    expect(csv[1]).toBe(
      'Stock,RELIANCE,"Reliance, Industries",Equity,2023-01-02,2025-06-02,10,10000.00,14000.00,4000.00,Long term',
    );
  });
});
