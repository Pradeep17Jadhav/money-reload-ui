import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HoldingsTable, {
  HOLDINGS_COLUMNS_KEY,
} from "@/components/Stocks/HoldingsTable/HoldingsTable";
import type { StockHolding } from "@/types/StockTypes";

const holding: StockHolding = {
  id: "infy",
  symbol: "INFY",
  exchange: "NSE",
  name: "Infosys Ltd",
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
  },
  deletedAt: null,
  createdAt: "",
  updatedAt: "",
};

const headers = () =>
  within(screen.getByTestId("holdings-table"))
    .getAllByRole("columnheader", { hidden: true })
    .map((cell) => cell.textContent);

describe("HoldingsTable column chooser", () => {
  beforeEach(() => window.localStorage.clear());

  it("shows the compact columns by default", () => {
    render(<HoldingsTable holdings={[holding]} />);
    expect(headers()).toContain("Day %");
    expect(headers()).not.toContain("CAGR");
  });

  it("toggles columns and remembers the choice", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<HoldingsTable holdings={[holding]} />);

    await user.click(screen.getByTestId("holdings-columns-button"));
    const chooser = screen.getByTestId("holdings-columns");
    await user.click(within(chooser).getByLabelText("CAGR"));
    await user.click(within(chooser).getByLabelText("Avg price"));

    expect(headers()).toContain("CAGR");
    expect(headers()).not.toContain("Avg price");
    expect(
      JSON.parse(window.localStorage.getItem(HOLDINGS_COLUMNS_KEY) ?? "[]"),
    ).toContain("cagr");

    unmount();
    render(<HoldingsTable holdings={[holding]} />);
    expect(headers()).toContain("CAGR");
    expect(headers()).not.toContain("Avg price");
  });

  it("offers presets and ignores a broken stored value", async () => {
    window.localStorage.setItem(HOLDINGS_COLUMNS_KEY, "not json");
    const user = userEvent.setup();
    render(<HoldingsTable holdings={[holding]} />);
    expect(headers()).not.toContain("Held");

    await user.click(screen.getByTestId("holdings-columns-button"));
    await user.click(screen.getByRole("button", { name: "All columns" }));
    expect(headers()).toEqual(
      expect.arrayContaining(["Held", "CAGR", "Day % of inv."]),
    );

    await user.click(screen.getByRole("button", { name: "Compact" }));
    expect(headers()).not.toContain("CAGR");
  });
});

describe("HoldingsTable sorting", () => {
  const symbols = () =>
    screen
      .getAllByRole("rowheader")
      .map((cell) => /INFY|TCSX/.exec(cell.textContent ?? "")?.[0]);

  it("starts with the largest value and turns around on every press", async () => {
    const user = userEvent.setup();
    const small: StockHolding = {
      ...holding,
      id: "tcs",
      symbol: "TCSX",
      figures: { ...holding.figures, currentValue: 1_000 },
    };
    render(<HoldingsTable holdings={[small, holding]} />);
    expect(symbols()).toEqual(["INFY", "TCSX"]);

    const heading = screen.getByRole("button", { name: /^Current/ });
    await user.click(heading);
    expect(symbols()).toEqual(["TCSX", "INFY"]);

    await user.click(heading);
    expect(symbols()).toEqual(["INFY", "TCSX"]);
  });
});
