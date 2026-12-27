import { renderHook, waitFor } from "@testing-library/react";
import { useAuth } from "@/contexts/authContext";
import { listExpenses, listLoans } from "@/services/finance/records";
import { useExpenseTotals } from "@/components/Expenses/useExpenseTotals";
import { ExpenseCategory, LoanType } from "@/types/FinanceTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/services/finance/records", () => ({
  listExpenses: jest.fn(),
  listLoans: jest.fn(),
}));

const authorisedRequest = jest.fn();
const loan = {
  id: "loan",
  lender: "HDFC Bank",
  loanType: LoanType.HOME,
  emiAmount: 44_200_00,
  loanCalculationId: null,
};

beforeEach(() => {
  (useAuth as jest.Mock).mockReturnValue({ authorisedRequest });
  (listExpenses as jest.Mock).mockResolvedValue({
    meta: { totalPages: 1 },
    items: [
      {
        id: "food",
        amount: 2_500_00,
        category: ExpenseCategory.FOOD,
        isEssential: false,
      },
      {
        id: "emi",
        amount: null,
        loanId: "loan",
        date: "2026-12-05",
        isEssential: true,
      },
      {
        id: "bill",
        amount: 9_000_00,
        category: ExpenseCategory.CREDIT_CARD_BILL,
      },
    ],
  });
});

describe("useExpenseTotals", () => {
  it("adds the loan's instalment, leaves out card bills, and waits for the loans", async () => {
    let answer: (value: unknown) => void = () => {};
    (listLoans as jest.Mock).mockReturnValue(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );
    const { result } = renderHook(() =>
      useExpenseTotals(0, "2026-12-01", "2026-12-31"),
    );

    await waitFor(() => expect(listLoans).toHaveBeenCalled());
    expect(result.current.isLoading).toBe(true);

    answer({ items: [loan] });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current).toMatchObject({
      totalExpense: 46_700_00,
      essentialTotal: 44_200_00,
      recordCount: 2,
      cardBillTotal: 9_000_00,
      unresolved: 0,
    });
  });
});
