import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import InvestmentsPage from "@/app/investments/InvestmentsPage";
import { useAuth } from "@/contexts/authContext";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));

const market = {
  summary: {
    holdingsCount: 1,
    invested: 300_000,
    pricedInvested: 200_000,
    currentValue: 250_000,
    pnl: 50_000,
    pnlPercent: 25,
    dayChange: 0,
  },
};
const none = {
  summary: { ...market.summary, holdingsCount: 0, invested: 0, pricedInvested: 0, currentValue: 0 },
};
const overview = {
  investments: [],
  total: 0,
  stocks: market,
  funds: none,
  gold: { summary: { items: 2, cost: 1_000_000, worth: 1_500_000 } },
  providentFund: {
    summary: { total: 5_000_000, invested: 4_000_000 },
    monthly: { employee: 100_000, voluntary: 20_000, employer: 70_000, pension: 30_000 },
  },
};

const history = {
  range: "1y",
  points: ["2026-12-23", "2026-12-30"].map((date) => ({
    date,
    stocks: { value: 350_000, invested: 300_000 },
    funds: { value: 0, invested: 0 },
    gold: { value: 1_500_000, invested: 1_000_000 },
    providentFund: { value: 5_000_000, invested: 4_000_000 },
  })),
  missing: { stocks: [], funds: [], gold: ["Gold"] },
};

beforeEach(() => localStorage.clear());

const show = (data: object) => {
  (useAuth as jest.Mock).mockReturnValue({
    isSignedIn: true,
    authorisedRequest: jest
      .fn()
      .mockImplementation((path: string) =>
        Promise.resolve(path.startsWith("/investments/history") ? history : data),
      ),
  });
  render(<InvestmentsPage />);
};

describe("InvestmentsPage", () => {
  it("shows PF and gold, and counts them in the total", async () => {
    show(overview);
    expect(await screen.findByText("₹50,000.00")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Provident Fund/ })).toHaveAttribute(
      "href",
      "/provident-fund",
    );
    expect(screen.getByTestId("gold-tile")).toHaveTextContent("2 items");
    // Stocks 2,500 with 1,000 unpriced at cost, gold 15,000 and PF 50,000.
    expect(screen.getByText("₹68,500.00")).toBeInTheDocument();
    expect(screen.getByText("₹1,900.00")).toBeInTheDocument();
  });

  it("leaves out the kinds that are not ticked, and remembers it", async () => {
    const user = userEvent.setup();
    show(overview);
    const button = await screen.findByTestId("investment-kinds");
    expect(button).toHaveTextContent("All investments");
    expect(await screen.findByTestId("investment-history")).toBeInTheDocument();
    expect(await screen.findByText(/No past prices yet for Gold/)).toBeInTheDocument();

    await user.click(button);
    await user.click(await screen.findByRole("checkbox", { name: "Gold" }));
    // Stocks 3,500 and PF 50,000.
    expect(await screen.findByText("₹53,500.00")).toBeInTheDocument();
    expect(screen.getByText("Without Gold")).toBeInTheDocument();
    expect(screen.queryByTestId("gold-tile")).not.toBeInTheDocument();
    expect(screen.queryByText(/No past prices yet/)).not.toBeInTheDocument();
    expect(button).toHaveTextContent("2 of 3 kinds");
    await waitFor(() =>
      expect(localStorage.getItem("moneyreload.investments.hidden")).toContain("gold"),
    );
  });

  it("says what to do when every kind is left out", async () => {
    localStorage.setItem(
      "moneyreload.investments.hidden",
      JSON.stringify(["stocks", "gold", "providentFund"]),
    );
    show(overview);
    expect(await screen.findByText(/Tick at least one/)).toBeInTheDocument();
    expect(screen.queryByTestId("investment-history")).not.toBeInTheDocument();
  });

  it("invites to the two pages when there is nothing in them", async () => {
    show({
      ...overview,
      gold: { summary: { items: 0, cost: 0, worth: 0 } },
      providentFund: { summary: { total: 0, invested: 0 } },
    });
    expect(await screen.findByText("Work out your PF from your salary")).toBeInTheDocument();
    expect(screen.getByText("Track coins, ornaments and digital gold")).toBeInTheDocument();
  });

  it("warns when the same money may be in the list by hand", async () => {
    show({
      ...overview,
      investments: [
        {
          id: "i1",
          title: "My gold",
          type: "gold",
          startDate: "2024-01-01",
          amount: 100_000,
          currentValue: 100_000,
          status: "active",
        },
      ],
    });
    expect(await screen.findByRole("note")).toHaveTextContent("gold in the list below");
  });
});
