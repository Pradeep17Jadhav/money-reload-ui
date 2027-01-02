import { act, renderHook, waitFor } from "@testing-library/react";
import { useAuth } from "@/contexts/authContext";
import { useAutoLoanInstallments } from "@/components/Expenses/useAutoLoanInstallments";
import { CalculationType } from "@/types/Loan/CalculationTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";
import {
  Destination,
  InterestType,
  LoanStatus,
  LoanType,
  PaymentMode,
} from "@/types/FinanceTypes";
import type { Expense, Loan } from "@/types/FinanceTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));

const mockUseAuth = useAuth as unknown as jest.Mock;

const MONTH = "2026-11";
const EXPENSE_LIST_PATH = `/expenses?from=${MONTH}-01&to=${MONTH}-30&limit=100`;
const LOAN_LIST_PATH = "/loans?limit=100";

type RequestOptions = { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown };

const loan = (overrides: Partial<Loan> = {}): Loan => ({
  id: "loan-active",
  deletedAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  title: "Home",
  lender: "HDFC",
  loanType: LoanType.HOME,
  principal: 10_000_000,
  interestRate: 8,
  interestType: InterestType.REDUCING_BALANCE,
  startDate: "2020-01-01",
  endDate: null,
  emiAmount: 500_000,
  emiDay: 10,
  tenureMonths: 240,
  undisbursedAmount: null,
  loanCalculationId: null,
  status: LoanStatus.ACTIVE,
  purpose: null,
  reference: null,
  notes: null,
  ...overrides,
});

const calculation = (
  overrides: Partial<SavedLoanCalculation> = {}
): SavedLoanCalculation => ({
  id: "calc-car",
  name: "Car plan",
  description: null,
  calculationType: CalculationType.CAR,
  currency: "INR",
  loan: {
    loanAmount: 1_000_000,
    rateOfInterest: 8,
    tenure: { years: 2, months: 0 },
    startMonth: "2026-01",
  },
  prepayments: [],
  monthChanges: [],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

const expense = (overrides: Partial<Expense> = {}): Expense => ({
  id: "exp-1",
  title: "Home EMI",
  amount: null,
  date: "2026-11-05",
  category: null,
  installmentType: null,
  loanId: "loan-active",
  paymentMode: PaymentMode.NACH,
  bankId: null,
  cardId: null,
  destination: Destination.BANK_ACCOUNT,
  merchant: null,
  reason: null,
  reference: null,
  isEssential: true,
  notes: null,
  createdAt: "2026-11-05T00:00:00.000Z",
  updatedAt: "2026-11-05T00:00:00.000Z",
  deletedAt: null,
  ...overrides,
});

/**
 * A request double routed only by the paths the real transport helpers build. A single mock is
 * used for reads and writes so the assertions describe what actually crossed the boundary.
 */
const createRequest = ({
  loans,
  calculations = [],
  expenses = [],
}: {
  loans: Loan[];
  calculations?: SavedLoanCalculation[];
  expenses?: Expense[];
}) =>
  jest.fn(async (path: string, options?: RequestOptions) => {
    if (path === LOAN_LIST_PATH) {
      return { items: loans };
    }
    if (path.startsWith("/loan-calculations")) {
      return { items: calculations };
    }
    if (path === EXPENSE_LIST_PATH) {
      return { items: expenses };
    }
    if (path.startsWith("/expenses") && options?.method === "POST") {
      return { id: "created" };
    }
    if (path.startsWith("/expenses") && options?.method === "PATCH") {
      return { id: "patched" };
    }
    throw new Error(`Unexpected request: ${path} ${options?.method ?? "GET"}`);
  });

const callsWithMethod = (request: jest.Mock, method: "POST" | "PATCH") =>
  request.mock.calls.filter((call) => call[1]?.method === method);

const renderSeed = (onSeeded: () => void, listError: string | null = null) =>
  renderHook(() =>
    useAutoLoanInstallments({
      month: MONTH,
      isListLoading: false,
      listError,
      onSeeded,
    })
  );

const storedLoan = loan();
const importedLoan = loan({
  id: "loan-imported",
  title: "Car",
  loanCalculationId: "calc-car",
  principal: null,
  interestRate: null,
  endDate: null,
  emiAmount: null,
  tenureMonths: null,
  startDate: "2026-01-01",
});
const unresolvableImport = loan({
  id: "loan-unresolved",
  title: "Unresolved",
  loanCalculationId: "calc-missing",
  principal: null,
  interestRate: null,
  endDate: null,
  emiAmount: null,
  tenureMonths: null,
  startDate: "2026-01-01",
});
const closedLoan = loan({ id: "loan-closed", status: LoanStatus.CLOSED });
const noEmiDayLoan = loan({ id: "loan-no-day", emiDay: null });
const allLoans = [
  storedLoan,
  importedLoan,
  unresolvableImport,
  closedLoan,
  noEmiDayLoan,
];

beforeEach(() => {
  jest.clearAllMocks();
});

describe("seeding the month's loan instalments", () => {
  it("posts one linked instalment per payable loan, with exactly the payload the API accepts", async () => {
    const request = createRequest({ loans: allLoans, calculations: [calculation()] });
    mockUseAuth.mockReturnValue({ authorisedRequest: request });
    const onSeeded = jest.fn();

    const { result } = renderSeed(onSeeded);

    await waitFor(() => {
      expect(onSeeded).toHaveBeenCalledTimes(1);
    });

    const posts = callsWithMethod(request, "POST");
    // These loans have no linked bank account, so the instalment cannot be a NACH debit.
    expect(posts.map(([, options]) => options?.body)).toEqual([
      {
        title: "Home EMI",
        date: "2026-11-10",
        loanId: "loan-active",
        paymentMode: PaymentMode.OTHER,
        destination: Destination.BANK_ACCOUNT,
        isEssential: true,
        notes: "Auto-generated loan instalment for 2026-11.",
      },
      {
        title: "Car EMI",
        date: "2026-11-10",
        loanId: "loan-imported",
        paymentMode: PaymentMode.OTHER,
        destination: Destination.BANK_ACCOUNT,
        isEssential: true,
        notes: "Auto-generated loan instalment for 2026-11.",
      },
    ]);

    // The exact key set from `installmentPayloads.ts`: nothing derived from the loan is sent.
    for (const [, options] of posts) {
      expect(Object.keys(options?.body as object).sort()).toEqual(
        [
          "date",
          "destination",
          "isEssential",
          "loanId",
          "notes",
          "paymentMode",
          "title",
        ].sort()
      );
    }

    // Closed, no-EMI-day and unresolvable imported loans produce neither a post nor a patch.
    expect(posts).toHaveLength(2);
    expect(callsWithMethod(request, "PATCH")).toEqual([]);
    expect(request).toHaveBeenCalledWith(LOAN_LIST_PATH);
    expect(request).toHaveBeenCalledWith(
      "/loan-calculations?ids=calc-car%2Ccalc-missing&limit=2"
    );
    expect(request).toHaveBeenCalledWith(EXPENSE_LIST_PATH);
    expect(result.current.loansWithoutEmiDate).toBe(1);
    expect(onSeeded).toHaveBeenCalledTimes(1);
  });

  it("moves an existing row's date only, and posts nothing when no instalment is missing", async () => {
    const request = createRequest({
      // The loan's EMI date was changed after the instalment was saved.
      loans: [{ ...storedLoan, updatedAt: "2026-11-06T00:00:00.000Z" }],
      expenses: [expense({ id: "exp-1", loanId: "loan-active", date: "2026-11-05" })],
    });
    mockUseAuth.mockReturnValue({ authorisedRequest: request });
    const onSeeded = jest.fn();

    renderSeed(onSeeded);

    await waitFor(() => {
      expect(onSeeded).toHaveBeenCalledTimes(1);
    });

    expect(callsWithMethod(request, "POST")).toEqual([]);
    expect(callsWithMethod(request, "PATCH")).toEqual([
      ["/expenses/exp-1", { method: "PATCH", body: { date: "2026-11-10" } }],
    ]);
    expect(onSeeded).toHaveBeenCalledTimes(1);
  });

  it("writes nothing when the month's list could not be read", async () => {
    const request = createRequest({ loans: allLoans, calculations: [calculation()] });
    mockUseAuth.mockReturnValue({ authorisedRequest: request });
    const onSeeded = jest.fn();

    const { result } = renderSeed(onSeeded, "Could not read expenses");

    await waitFor(() => {
      expect(result.current.loansWithoutEmiDate).toBe(1);
    });
    await act(async () => {
      await Promise.resolve();
    });

    expect(callsWithMethod(request, "POST")).toEqual([]);
    expect(callsWithMethod(request, "PATCH")).toEqual([]);
    expect(onSeeded).not.toHaveBeenCalled();
  });

  it("does not repeat a completed batch when a rerender re-runs the effect", async () => {
    const request = createRequest({ loans: allLoans, calculations: [calculation()] });
    mockUseAuth.mockReturnValue({ authorisedRequest: request });
    const onSeeded = jest.fn();

    const { rerender } = renderHook(
      ({ seeded }: { seeded: () => void }) =>
        useAutoLoanInstallments({
          month: MONTH,
          isListLoading: false,
          listError: null,
          onSeeded: seeded,
        }),
      { initialProps: { seeded: onSeeded } }
    );

    await waitFor(() => {
      expect(onSeeded).toHaveBeenCalledTimes(1);
    });
    expect(callsWithMethod(request, "POST")).toHaveLength(2);

    // A new callback identity makes the effect run again; the ref guard must still hold.
    const replacement = jest.fn();
    rerender({ seeded: replacement });
    await act(async () => {
      await Promise.resolve();
    });

    expect(callsWithMethod(request, "POST")).toHaveLength(2);
    expect(callsWithMethod(request, "PATCH")).toEqual([]);
    expect(onSeeded).toHaveBeenCalledTimes(1);
    expect(replacement).not.toHaveBeenCalled();
  });

  it("keeps a date the user set on the instalment after the loan last changed", async () => {
    const request = createRequest({
      loans: [{ ...storedLoan, updatedAt: "2026-10-01T00:00:00.000Z" }],
      expenses: [
        expense({
          id: "exp-1",
          loanId: "loan-active",
          date: "2026-11-03",
          updatedAt: "2026-11-03T00:00:00.000Z",
        }),
      ],
    });
    mockUseAuth.mockReturnValue({ authorisedRequest: request });
    const onSeeded = jest.fn();

    renderSeed(onSeeded);

    await waitFor(() => {
      expect(request).toHaveBeenCalled();
    });
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(callsWithMethod(request, "PATCH")).toEqual([]);
    expect(onSeeded).not.toHaveBeenCalled();
  });
});
