import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import IncomeTaxCalculatorWithSavedCalculations from "@/components/IncomeTax/IncomeTaxCalculatorWithSavedCalculations/IncomeTaxCalculatorWithSavedCalculations";
import { useAuth } from "@/contexts/authContext";
import { salary, salaryList } from "@/sdk/finance/salary.fixtures";
import type { Budget } from "@/types/ConfigTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));

/** A flat rate over the first 4 lakh, so that a year taxed with another year's slabs shows. */
const budget = (financialYear: string, taxInPercent: number): Budget => ({
  year: 2026,
  financialYear,
  assessmentYear: financialYear,
  name: financialYear,
  regime: "New",
  applyMarginalRelief: false,
  rebate: { amount: 0, type: "up to" },
  standardDeduction: { amount: 75_000, type: "salaried" },
  taxes: [],
  slabs: [
    { incomeFrom: 0, incomeTo: 400_000, taxInPercent: 0 },
    { incomeFrom: 400_000, incomeTo: -1, taxInPercent },
  ],
});
const config = { faqs: [], budgets: [budget("2026-27", 10), budget("2025-26", 20)] };

const open = (isSignedIn = true, list = salaryList(salary(), salary({ id: "s0", financialYear: "2025-26" }))) => {
  (useAuth as jest.Mock).mockReturnValue({
    isSignedIn,
    authorisedRequest: jest.fn(async (path: string) =>
      path === "/salaries" ? list : { items: [], meta: {} },
    ),
  });
  render(<IncomeTaxCalculatorWithSavedCalculations incomeTaxConfig={config} />);
};
const pick = async (name: RegExp) => {
  const user = userEvent.setup();
  await waitFor(() => expect(screen.getByLabelText("Import Your Salary")).toBeEnabled());
  await user.click(screen.getByLabelText("Import Your Salary"));
  await user.click(await screen.findByRole("option", { name }));
};

afterEach(() => window.history.replaceState(null, "", "/"));

describe("importing a salary into the income tax calculator", () => {
  it("taxes the salary and the bonuses with the slabs of their own year", async () => {
    open();
    await pick(/2025-26/);
    // 14,10,000 less 75,000 and the first 4,00,000, at 20%: 1,87,000.
    const panel = await screen.findByTestId("salary-take-home");
    expect(panel).toHaveTextContent("₹1,87,000.00");
    // 12,32,600 take-home and 96,000 TDS, less the tax.
    expect(screen.getByTestId("take-home-after-tax")).toHaveTextContent("₹11,41,600.00");
    expect(panel).toHaveTextContent("₹91,000.00");
  });

  it("follows the link of the salary page", async () => {
    window.history.replaceState(null, "", "/income-tax-calculator?salary=2026-27");
    open();
    expect(await screen.findByTestId("salary-take-home")).toHaveTextContent("₹93,500.00");
  });

  it("taxes the income again when the year is changed", async () => {
    open();
    await pick(/2026-27/);
    await screen.findByTestId("salary-take-home");
    const user = userEvent.setup();
    await user.click(screen.getByLabelText("Year Of Taxation"));
    await user.click(await screen.findByRole("option", { name: /Financial Year 2025-26/ }));
    await waitFor(() => expect(screen.getAllByText(/1,87,000/).length).toBeGreaterThan(0));
    expect(screen.queryByTestId("salary-take-home")).not.toBeInTheDocument();
  });

  it("says so when it has no slabs for the year", async () => {
    open(true, salaryList(salary({ financialYear: "2020-21" })));
    await pick(/2020-21/);
    expect(await screen.findByText(/no tax slabs for 2020-21/)).toBeInTheDocument();
  });

  it("is not there for a visitor", () => {
    open(false);
    expect(screen.queryByTestId("salary-import")).not.toBeInTheDocument();
  });
});
