import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import LoansPage from "../LoansPage";
import { listBanks, listLoans } from "@/services/finance/records";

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
});
