import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NetWorthPage from "@/app/net-worth/NetWorthPage";
import { useInvestmentOverview } from "@/components/Investments/useInvestmentOverview";
import { useLoanTotals } from "@/components/Loans/useLoanTotals";
import { useAuth } from "@/contexts/authContext";
import { todayAsMonth } from "@/helpers/dates";
import type { NetWorthRecord } from "@/types/NetWorthTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("@/components/Investments/useInvestmentOverview", () => ({
  useInvestmentOverview: jest.fn(),
}));
jest.mock("@/components/Loans/useLoanTotals", () => ({ useLoanTotals: jest.fn() }));

const month = todayAsMonth();
const bank: NetWorthRecord["items"][number] = {
  id: "n1",
  kind: "bank_balance",
  isDebt: false,
  name: "HDFC savings",
  value: 20_000_000,
  asOf: "2026-12-01",
  notes: null,
};

let record: NetWorthRecord;
type Sent = { method?: string; body?: Record<string, unknown> };
const request = jest.fn(async (path: string, options?: Sent) => {
  if (path.startsWith("/cards/summary")) return { totalOutstanding: 5_000_000 };
  if (path === "/net-worth/snapshots") {
    const { assets, debts } = options?.body as { assets: number; debts: number };
    record = {
      ...record,
      history: [
        ...record.history.filter((point) => point.month !== month),
        { month, assets, debts, net: assets - debts },
      ],
    };
  }
  return record;
});
const sentTo = (path: string) =>
  request.mock.calls.filter(([to, options]) => to === path && options?.method);

const loans = (change = {}) =>
  (useLoanTotals as jest.Mock).mockReturnValue({
    totalOwed: 45_000_000,
    unresolved: 0,
    isLoading: false,
    error: null,
    ...change,
  });

beforeEach(() => {
  localStorage.clear();
  request.mockClear();
  record = {
    items: [bank],
    history: [{ month: "2026-01", assets: 50_000_000, debts: 0, net: 50_000_000 }],
  };
  loans();
  (useInvestmentOverview as jest.Mock).mockReturnValue({
    everything: { invested: 80_000_000, value: 100_000_000, count: 4 },
    isLoading: false,
    error: null,
  });
  (useAuth as jest.Mock).mockReturnValue({ isSignedIn: true, authorisedRequest: request });
});

describe("NetWorthPage", () => {
  it("adds up what is tracked elsewhere and what was added here", async () => {
    render(<NetWorthPage />);

    const hero = await screen.findByTestId("net-worth-hero");
    expect(hero).toHaveTextContent("₹7,00,000.00");
    expect(hero).toHaveTextContent("Up ₹2,00,000.00 since Jan 2026");
    expect(screen.getByTestId("net-worth-assets")).toHaveTextContent("Bank balance");
    expect(screen.getByRole("link", { name: "Loans" })).toHaveAttribute("href", "/loans");
    expect(screen.getByTestId("net-worth-debts")).toHaveTextContent("₹50,000.00");
  });

  it("keeps this month's figures once, and only once they settle", async () => {
    render(<NetWorthPage />);
    await screen.findByTestId("net-worth-hero");
    expect(sentTo("/net-worth/snapshots")).toHaveLength(0);

    await waitFor(() => expect(sentTo("/net-worth/snapshots")).toHaveLength(1), { timeout: 3000 });
    expect(sentTo("/net-worth/snapshots")[0][1]?.body).toEqual({
      month,
      assets: 120_000_000,
      debts: 50_000_000,
    });
    await act(() => new Promise((resolve) => setTimeout(resolve, 1700)));
    expect(sentTo("/net-worth/snapshots")).toHaveLength(1);
  });

  it("does not keep figures that miss a loan, and says so", async () => {
    loans({ unresolved: 1 });
    render(<NetWorthPage />);

    expect(await screen.findByRole("note")).toHaveTextContent("One loan could not be read");
    await act(() => new Promise((resolve) => setTimeout(resolve, 1700)));
    expect(sentTo("/net-worth/snapshots")).toHaveLength(0);
  });

  it("adds a debt", async () => {
    const user = userEvent.setup();
    render(<NetWorthPage />);
    await screen.findByTestId("net-worth-hero");
    await user.click(screen.getByRole("button", { name: "Add item" }));
    await user.click(await screen.findByRole("tab", { name: "I owe it" }));
    await user.type(screen.getByLabelText("Name"), "Ravi");
    await user.type(screen.getByLabelText("Still to pay (₹)"), "2500.50");
    const buttons = screen.getAllByRole("button", { name: "Add item" });
    await user.click(buttons[buttons.length - 1]);

    await waitFor(() => expect(sentTo("/net-worth/items")).toHaveLength(1));
    expect(sentTo("/net-worth/items")[0][1]).toMatchObject({
      method: "POST",
      body: { kind: "money_borrowed", name: "Ravi", value: 250_050, notes: null },
    });
  });
});
