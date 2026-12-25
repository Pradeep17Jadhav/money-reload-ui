import { render, screen } from "@testing-library/react";

import TransactionsRoutePage from "@/app/transactions/TransactionsRoutePage";

const authorisedRequest = jest.fn(async (path: string) =>
  path.startsWith("/transactions/summary")
    ? {
        months: [],
        totals: {
          expenseAmount: 25_000_00,
          incomeAmount: 100_000_00,
          netAmount: 75_000_00,
          cardBillAmount: 0,
          count: 2,
        },
      }
    : { items: [], meta: {} },
);

jest.mock("@/contexts/authContext", () => ({
  useAuth: () => ({ authorisedRequest }),
}));

jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

describe("Transactions page", () => {
  it("shows the totals the API sends", async () => {
    render(<TransactionsRoutePage />);

    expect(await screen.findByTestId("summary-tile-income")).toHaveTextContent("1,00,000");
    expect(screen.getByTestId("summary-tile-expenses")).toHaveTextContent("25,000");
    expect(screen.getByTestId("summary-tile-net")).toHaveTextContent("75,000");
  });
});
