import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SalaryPage from "@/app/salary/SalaryPage";
import { useAuth } from "@/contexts/authContext";
import { salary, salaryList, structure } from "@/sdk/finance/salary.fixtures";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));

const request = jest.fn();

/** Answers the list, and every write with the salary it changed. */
const serve = (...items: Parameters<typeof salaryList>) =>
  request.mockImplementation(async (path: string, options?: { method?: string }) =>
    path === "/salaries" && !options ? salaryList(...items) : { salary: items[0] ?? salary() },
  );
const written = () => {
  const [path, options] = request.mock.calls.find(([, sent]) => sent?.method) ?? [];
  return { path, ...options };
};

beforeEach(() => {
  jest.clearAllMocks();
  (useAuth as jest.Mock).mockReturnValue({ isSignedIn: true, authorisedRequest: request });
});

describe("SalaryPage", () => {
  it("shows the year with its changes and bonuses", async () => {
    serve(salary());
    render(<SalaryPage />);

    expect(await screen.findByTestId("salary-hero")).toHaveTextContent("₹12,32,600.00");
    const changes = screen.getByTestId("salary-changes");
    expect(changes).toHaveTextContent("Appraisal");
    expect(changes).toHaveTextContent("+10.00%");
    expect(screen.getByTestId("salary-bonuses")).toHaveTextContent("₹1,50,000.00");
    expect(screen.getByRole("link", { name: /Income tax on this year/ })).toHaveAttribute(
      "href",
      "/income-tax-calculator?salary=2026-27",
    );
  });

  it("adds a salary from 1 April, with 12% PF and a part of the user's own", async () => {
    const user = userEvent.setup();
    serve();
    render(<SalaryPage />);
    await user.click(within(await screen.findByTestId("salary-empty")).getByRole("button"));

    const dialog = within(await screen.findByTestId("salary-dialog"));
    await user.type(dialog.getByLabelText("Employer"), "Acme");
    await user.type(dialog.getByTestId("earning-amount-0"), "50000");
    await user.type(dialog.getByTestId("earning-amount-1"), "20000");
    expect(dialog.getByTestId("employee-pf")).toHaveValue("6000");
    expect(dialog.getByTestId("salary-preview")).toHaveTextContent("₹64,000.00");
    await user.click(dialog.getByRole("button", { name: "Add salary" }));

    await waitFor(() => expect(written().method).toBe("POST"));
    const { path, body } = written();
    expect(path).toBe("/salaries");
    expect(body.startDate).toMatch(/^\d{4}-04-01$/);
    expect(body.structure).toMatchObject({
      earnings: [
        { kind: "basic", amount: 5_000_000 },
        { kind: "hra", amount: 2_000_000 },
      ],
      employeePf: 600_000,
      employerPf: null,
    });
  });

  it("changes the salary from a month of the table, starting from the pay in force", async () => {
    const user = userEvent.setup();
    serve(salary());
    render(<SalaryPage />);
    await user.click(await screen.findByRole("button", { name: "Month by month" }));
    await user.click(screen.getByRole("button", { name: /May 2026/ }));

    const dialog = within(await screen.findByTestId("revision-dialog"));
    const basic = dialog.getByTestId("earning-amount-0");
    expect(basic).toHaveValue("50000");
    await user.clear(basic);
    await user.type(basic, "55000");
    await user.click(dialog.getByRole("button", { name: "Add change" }));

    await waitFor(() => expect(written().path).toBe("/salaries/s1/revisions"));
    expect(written()).toMatchObject({
      method: "POST",
      body: {
        effectiveFrom: "2026-05-01",
        structure: { employeePf: 660_000, deductions: structure.deductions },
      },
    });
  });

  it("opens the change a month already has", async () => {
    const user = userEvent.setup();
    serve(salary());
    render(<SalaryPage />);
    await user.click(await screen.findByRole("button", { name: "Month by month" }));
    await user.click(screen.getByRole("button", { name: "Oct 2026 (changed)" }));

    const dialog = within(await screen.findByTestId("revision-dialog"));
    expect(dialog.getByText("Edit salary change")).toBeInTheDocument();
    expect(dialog.getByTestId("earning-amount-0")).toHaveValue("60000");
  });

  it("adds a second bonus", async () => {
    const user = userEvent.setup();
    serve(salary());
    render(<SalaryPage />);
    await user.click(await screen.findByRole("button", { name: "Add bonus" }));
    const dialog = within(await screen.findByTestId("bonus-dialog"));
    await user.type(dialog.getByTestId("bonus-amount"), "25000");
    await user.click(dialog.getByRole("button", { name: "Add bonus" }));

    await waitFor(() => expect(written().path).toBe("/salaries/s1/bonuses"));
    expect(written().body).toMatchObject({ type: "performance", amount: 2_500_000 });
  });

  it("starts the next year, and only offers it once", async () => {
    const user = userEvent.setup();
    serve(salary());
    const { unmount } = render(<SalaryPage />);
    await user.click(await screen.findByRole("button", { name: "Start 2027-28" }));
    await waitFor(() => expect(written().path).toBe("/salaries/s1/carry-forward"));
    unmount();

    serve(salary(), salary({ id: "s2", financialYear: "2027-28" }));
    render(<SalaryPage />);
    await screen.findByTestId("salary-hero");
    await user.click(screen.getByRole("tab", { name: "2026-27" }));
    expect(screen.queryByRole("button", { name: "Start 2027-28" })).not.toBeInTheDocument();
  });

  it("asks before a salary is deleted", async () => {
    const user = userEvent.setup();
    serve(salary());
    render(<SalaryPage />);
    await user.click(await screen.findByRole("button", { name: "Delete" }));
    expect(written().method).toBeUndefined();
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(written()).toMatchObject({ path: "/salaries/s1", method: "DELETE" }));
  });
});
