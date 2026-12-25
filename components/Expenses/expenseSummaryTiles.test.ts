import { expenseSummaryTiles } from "@/components/Expenses/ExpenseConfig";
import type { ExpenseTotals } from "@/components/Expenses/ExpenseConfig";

const totals = (overrides: Partial<ExpenseTotals> = {}): ExpenseTotals => ({
  totalExpense: 100_000,
  essentialTotal: 40_000,
  nonEssentialTotal: 60_000,
  recordCount: 2,
  linkedExpenses: 0,
  cardBillCount: 0,
  cardBillTotal: 0, unregisteredTotal: 0,
  unresolved: 0,
  isLoading: false,
  error: null,
  ...overrides,
});

describe("expenseSummaryTiles", () => {
  it("adds no card-bill tile when no bill was paid", () => {
    expect(expenseSummaryTiles(totals()).map((tile) => tile.label)).not.toContain(
      "Card bills paid"
    );
  });

  it("shows bill payments apart from the spending totals", () => {
    const tiles = expenseSummaryTiles(totals({ cardBillCount: 1, cardBillTotal: 50_000 }));
    const total = tiles.find((tile) => tile.label === "Total expenses");
    const bills = tiles.find((tile) => tile.label === "Card bills paid");

    expect(bills).toBeDefined();
    expect(total?.value).not.toBe(bills?.value);
  });
});
