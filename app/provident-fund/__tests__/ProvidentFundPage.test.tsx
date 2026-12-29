import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProvidentFundPage from "@/app/provident-fund/ProvidentFundPage";
import { useAuth } from "@/contexts/authContext";
import type { PfAccount, PfYear } from "@/types/ProvidentFundTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));

const request = jest.fn();

const parts = { employee: 1_440_000, voluntary: 0, employer: 1_100_100, pension: 339_900 };
const year: PfYear = {
  ...parts,
  financialYear: "2026-27",
  ratePercent: 8.25,
  isRateNotified: false,
  opening: 50_000_000,
  interest: 3_100_000,
  adjustment: 0,
  closing: 55_640_100,
  pensionClosing: 2_000_000,
  isComplete: false,
};
const account: PfAccount = {
  summary: {
    total: 55_640_100,
    employee: 32_000_000,
    employer: 23_640_100,
    pension: 2_000_000,
    interest: 3_100_000,
    pendingInterest: 3_100_000,
    invested: 52_540_100,
    upTo: "2026-11",
  },
  rate: { financialYear: "2026-27", percent: 8.25, isNotified: false },
  monthly: parts,
  yearEnd: { total: 60_000_000, employee: 1, employer: 1, pension: 1, year },
  years: [year],
  months: ["2026-11", "2026-10"].map((month) => ({
    ...parts,
    month,
    interest: 300_000,
    adjustment: 0,
    balance: 55_000_000,
    pensionBalance: 2_000_000,
  })),
  balances: [
    {
      id: "p1",
      asOf: "2026-03-31",
      employee: 30_000_000,
      employer: 20_000_000,
      pension: 1_500_000,
      includedUpTo: "2026-02",
      notes: null,
    },
  ],
  hasSalary: true,
};
const written = () => {
  const [path, options] = request.mock.calls.find(([, sent]) => sent?.method) ?? [];
  return { path, ...options };
};

beforeEach(() => {
  jest.clearAllMocks();
  request.mockResolvedValue(account);
  (useAuth as jest.Mock).mockReturnValue({ isSignedIn: true, authorisedRequest: request });
});

describe("ProvidentFundPage", () => {
  it("shows both shares, the pension apart from them, and the year", async () => {
    render(<ProvidentFundPage />);
    const hero = await screen.findByTestId("pf-hero");
    expect(hero).toHaveTextContent("₹5,56,401.00");
    expect(hero).toHaveTextContent("Employee share");
    expect(hero).toHaveTextContent("₹20,000.00");
    expect(screen.getByTestId("pf-monthly")).toHaveTextContent("₹11,001.00");
    expect(
      within(screen.getByRole("table", { name: "Provident fund by financial year" })).getByText(
        /8.25%\*/,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/not notified yet/)).toBeInTheDocument();
  });

  it("saves a passbook balance with the last salary month in it", async () => {
    const user = userEvent.setup();
    render(<ProvidentFundPage />);
    await user.click(await screen.findByRole("button", { name: "Edit balance of 31 Mar 2026" }));
    const dialog = within(await screen.findByTestId("pf-balance-dialog"));
    const employee = dialog.getByTestId("pf-employee");
    await user.clear(employee);
    await user.type(employee, "310000");
    await user.click(dialog.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(written().method).toBe("PATCH"));
    expect(written()).toMatchObject({
      path: "/provident-fund/balances/p1",
      body: { asOf: "2026-03-31", employee: 31_000_000, pension: 1_500_000, includedUpTo: "2026-02" },
    });
  });

  it("asks for an amount before it saves", async () => {
    const user = userEvent.setup();
    render(<ProvidentFundPage />);
    await user.click(await screen.findByRole("button", { name: "Add balance" }));
    const dialog = within(await screen.findByTestId("pf-balance-dialog"));
    await user.click(dialog.getByRole("button", { name: "Add balance" }));
    expect(dialog.getByTestId("pf-employee")).toBeInvalid();
    expect(written().method).toBeUndefined();
  });

  it("points to the salary when there is nothing yet", async () => {
    request.mockResolvedValue({ ...account, hasSalary: false, balances: [], years: [], months: [] });
    render(<ProvidentFundPage />);
    const empty = await screen.findByTestId("pf-empty");
    expect(within(empty).getByRole("link", { name: "Open salary" })).toHaveAttribute(
      "href",
      "/salary",
    );
  });
});
