import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useRouter } from "next/navigation";
import LoansPage from "../LoansPage";
import { listBanks, listLoans } from "@/services/finance/records";
import type { Loan } from "@/types/FinanceTypes";

const authorisedRequest = jest.fn();

jest.mock("@/contexts/authContext", () => ({
  useAuth: () => ({ authorisedRequest, status: "authenticated", user: { id: "u1" } }),
}));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock("@/components/Loans/ImportLoanDialog/ImportLoanDialog", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("@/services/finance/records", () => ({
  ...jest.requireActual("@/services/finance/records"),
  listLoans: jest.fn(),
  listBanks: jest.fn(),
}));

const listOf = <T,>(items: T[]) => ({
  items,
  meta: { page: 1, limit: 20, total: items.length, totalPages: 1 },
});

describe("LoansPage", () => {
  beforeEach(() => {
    localStorage.clear();
    jest.mocked(listLoans).mockResolvedValue(listOf([]) as never);
    jest
      .mocked(listBanks)
      .mockResolvedValue(listOf([{ id: "b1", name: "HDFC Bank", accountLast4: "9876" }]) as never);
  });

  it("keeps what is typed into the loan form", async () => {
    render(<LoansPage />);
    await waitFor(() => expect(listBanks).toHaveBeenCalled());

    fireEvent.click(screen.getAllByRole("button", { name: /add loan/i })[0]);
    const title = await screen.findByTestId("field-title");
    fireEvent.change(title, { target: { value: "Home loan" } });
    fireEvent.change(screen.getByTestId("field-interestRate"), { target: { value: "8.5" } });

    expect(title).toHaveValue("Home loan");
    expect(screen.getByTestId("field-interestRate")).toHaveValue(8.5);
  });

  it("opens a loan in the calculator by its id, and puts nothing else in the address", async () => {
    const loan = {
      id: "loan-1",
      title: "Home loan",
      lender: "HDFC Bank",
      loanType: "home",
      principal: 5000000,
      interestRate: 8.5,
      interestType: "reducing_balance",
      startDate: "2024-03-01",
      endDate: "2044-03-01",
      emiAmount: null,
      emiDay: null,
      tenureMonths: 240,
      status: "active",
      loanCalculationId: null,
      createdAt: "2024-03-01T00:00:00.000Z",
      updatedAt: "2024-03-01T00:00:00.000Z",
    } as unknown as Loan;
    jest.mocked(listLoans).mockResolvedValue(listOf([loan]) as never);

    render(<LoansPage />);

    fireEvent.click(await screen.findByRole("button", { name: "Open in calculator: Home loan" }));

    const router = useRouter() as unknown as { push: jest.Mock };
    expect(router.push).toHaveBeenCalledWith("/loan-emi-calculator?loan=loan-1");
    expect(router.push.mock.calls[0]?.[0]).not.toMatch(/5000000|8\.5|2024-03/);
  });
});
