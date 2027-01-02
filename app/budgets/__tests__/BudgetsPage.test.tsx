import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BudgetsPage from "@/app/budgets/BudgetsPage";
import { useAuth } from "@/contexts/authContext";
import { todayAsMonth } from "@/helpers/dates";
import { monthsUpTo } from "@/components/Overview/useMoneyHistory";
import type { Budget } from "@/types/BudgetTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));

const month = todayAsMonth();
const spending = { food_and_drinks: 400_000, travel: 600_000, shopping: 900_000 };

let budgets: Budget[];
const request = jest.fn(async (path: string, options?: { method?: string }) => {
  if (path.startsWith("/overview/money-history")) {
    return {
      months: monthsUpTo(month, 6).map((key) => ({
        month: key,
        income: 0,
        expense: 1_900_000,
        byTag: spending,
      })),
      linked: [],
    };
  }
  if (options?.method === "DELETE") budgets = [];
  return { items: budgets };
});
const written = () => request.mock.calls.find(([, options]) => options?.method);

beforeEach(() => {
  localStorage.clear();
  request.mockClear();
  budgets = [
    {
      month: "2026-01",
      limits: [
        { tagId: "food_and_drinks", amount: 1_000_000 },
        { tagId: "travel", amount: 500_000 },
      ],
      total: null,
    },
  ];
  (useAuth as jest.Mock).mockReturnValue({ isSignedIn: true, authorisedRequest: request });
});

describe("BudgetsPage", () => {
  it("shows what is left, and what went over or has no limit", async () => {
    render(<BudgetsPage />);

    const hero = await screen.findByTestId("budget-hero");
    expect(hero).toHaveTextContent("Left to spend");
    expect(hero).toHaveTextContent("₹5,000.00");
    const rows = screen.getByTestId("budget-rows");
    expect(rows).toHaveTextContent("₹1,000.00 over");
    expect(rows).toHaveTextContent("₹6,000.00 left");
    expect(screen.getByTestId("budget-unplanned")).toHaveTextContent("Shopping");
  });

  it("says by how much a total is passed", async () => {
    budgets = [{ ...budgets[0], total: 1_800_000 }];
    render(<BudgetsPage />);

    const hero = await screen.findByTestId("budget-hero");
    expect(hero).toHaveTextContent("Over the budget by");
    expect(hero).toHaveTextContent("₹1,000.00");
  });

  it("sets a first budget from the averages", async () => {
    budgets = [];
    const user = userEvent.setup();
    render(<BudgetsPage />);
    await user.click(
      within(await screen.findByTestId("budget-empty")).getByRole("button", {
        name: "Set a budget",
      }),
    );
    await user.click(await screen.findByRole("button", { name: "Fill in my averages" }));
    await user.click(screen.getByRole("button", { name: "Save budget" }));

    await waitFor(() => expect(written()).toBeDefined());
    expect(written()).toEqual([
      "/budgets",
      {
        method: "POST",
        body: {
          month,
          limits: [
            { tagId: "food_and_drinks", amount: 400_000 },
            { tagId: "shopping", amount: 900_000 },
            { tagId: "travel", amount: 600_000 },
          ],
          total: null,
        },
      },
    ]);
  });

  it("refuses a total below its categories", async () => {
    const user = userEvent.setup();
    render(<BudgetsPage />);
    await user.click(await screen.findByRole("button", { name: "Change budget" }));
    await user.type(await screen.findByLabelText("Limit for everything (₹)"), "100");
    await user.click(screen.getByRole("button", { name: "Save budget" }));

    expect(await screen.findByText(/add up to ₹15,000.00, which is more/)).toBeInTheDocument();
    expect(written()).toBeUndefined();
  });

  it("deletes a budget after asking", async () => {
    const user = userEvent.setup();
    render(<BudgetsPage />);
    await user.click(await screen.findByRole("button", { name: /^Delete budget from/ }));
    await user.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", { name: /delete/i }),
    );

    expect(await screen.findByTestId("budget-empty")).toBeInTheDocument();
    expect(written()?.[0]).toBe("/budgets/2026-01");
  });
});
