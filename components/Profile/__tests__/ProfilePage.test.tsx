import { render, screen } from "@testing-library/react";
import { useAuth } from "@/contexts/authContext";
import { NO_FILTERS, useRecordSummary } from "@/hooks/Finance/useRecordSummary";
import { useLoanTotals } from "@/components/Loans/useLoanTotals";
import { useInvestmentOverview } from "@/components/Investments/useInvestmentOverview";
import { useExpenseTotals } from "@/components/Expenses/useExpenseTotals";
import type { ExpenseTotals } from "@/components/Expenses/ExpenseConfig";
import ProfilePage from "@/components/Profile/ProfilePage";
import { createAuthUser } from "@/tests/factories/authFactories";
import { formatPaise } from "@/helpers/money";
import { todayAsMonth } from "@/helpers/dates";
import { InvestmentType } from "@/types/FinanceTypes";
import type {
  CardBillsSummary,
  CardsSummary,
  GoalsSummary,
  IncomesSummary,
} from "@/types/FinanceTypes";
import {
  getCardBillsSummary,
  getCardsSummary,
  getGoalsSummary,
  getIncomesSummary,
} from "@/services/finance/records";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/hooks/Finance/useRecordSummary", () => ({
  NO_FILTERS: { sentinel: "no-filters" },
  useRecordSummary: jest.fn(),
}));
jest.mock("@/components/Loans/useLoanTotals", () => ({ useLoanTotals: jest.fn() }));
jest.mock("@/components/Expenses/useExpenseTotals", () => ({ useExpenseTotals: jest.fn() }));
jest.mock("@/components/Investments/useInvestmentOverview", () => ({
  useInvestmentOverview: jest.fn(),
}));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("@/components/Profile/TelegramPanel/TelegramPanel", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("@/components/Profile/EditProfileDialog/EditProfileDialog", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("@/components/Profile/ChangePasswordDialog/ChangePasswordDialog", () => ({
  __esModule: true,
  default: () => null,
}));

const mockUseAuth = useAuth as unknown as jest.Mock;
const mockUseRecordSummary = useRecordSummary as unknown as jest.Mock;
const mockUseExpenseTotals = useExpenseTotals as unknown as jest.Mock;
const mockUseLoanTotals = useLoanTotals as unknown as jest.Mock;
const mockUseInvestmentOverview = useInvestmentOverview as unknown as jest.Mock;

const INCOME = 250_000_75;
const EXPENSE = 100_000_25;
const BALANCE = INCOME - EXPENSE;
const TOTAL_INVESTED = 900_000_00;
const MONTHLY_CONTRIBUTION = 5_000_00;
const CARDS_PAID = 12_000_00;
const CARDS_OUTSTANDING = 75_000_00;
const TOTAL_PRINCIPAL = 200_000_00;

const incomes: IncomesSummary = {
  totalIncome: INCOME,
  recordCount: 3,
  averageIncome: INCOME / 3,
  byCategory: [],
  byPaymentMode: [],
  asOf: "2026-11-01",
};

const expenses: ExpenseTotals = {
  totalExpense: EXPENSE,
  essentialTotal: EXPENSE,
  nonEssentialTotal: 0,
  recordCount: 7,
  linkedExpenses: 2,
  cardBillCount: 0,
  cardBillTotal: 0, unregisteredTotal: 0,
  unresolved: 0,
  isLoading: false,
  error: null,
};

const goals: GoalsSummary = {
  totalGoals: 5,
  activeGoals: 3,
  achievedGoals: 2,
  totalTargetAmount: 1_000_000_00,
  totalCurrentAmount: 400_000_00,
  totalRemainingAmount: 600_000_00,
  overallProgressPercent: 42,
  byCategory: [],
  asOf: "2026-11-01",
};

const cardBills: CardBillsSummary = {
  month: "2026-11",
  totalDue: CARDS_PAID + 20_000_00,
  totalPaid: CARDS_PAID,
  totalPending: 20_000_00,
  totalOverdue: 0,
  billCount: 4,
  paidCount: 3,
  pendingCount: 1,
  overdueCount: 0,
  byCard: [],
  asOf: "2026-11-01",
};

const cards: CardsSummary = {
  totalCards: 3,
  creditCards: 2,
  debitCards: 1,
  activeCards: 3,
  blockedCards: 0,
  totalCreditLimit: 500_000_00,
  totalOutstanding: CARDS_OUTSTANDING,
  totalOverdue: 10_000_00,
  byCard: [],
  asOf: "2026-11-01",
};

const summariesByFetcher = new Map<unknown, unknown>([
  [getIncomesSummary, incomes],
  [getGoalsSummary, goals],
  [getCardBillsSummary, cardBills],
  [getCardsSummary, cards],
]);

const tile = (label: string) => screen.getByTestId(`profile-tile-${label}`);

beforeEach(() => {
  jest.clearAllMocks();

  mockUseAuth.mockReturnValue({
    user: createAuthUser(),
    status: "authenticated",
    refreshUser: jest.fn(),
  });

  mockUseRecordSummary.mockImplementation((_key: string, fetcher: unknown) => ({
    summary: summariesByFetcher.get(fetcher) ?? null,
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  }));

  mockUseExpenseTotals.mockReturnValue(expenses);

  mockUseLoanTotals.mockReturnValue({
    totalLoans: 5,
    activeLoans: 3,
    closedLoans: 2,
    totalPrincipal: TOTAL_PRINCIPAL,
    totalEmi: 45_000_00,
    importedLoans: 2,
    unresolved: 2,
    isLoading: false,
    error: null,
  });

  mockUseInvestmentOverview.mockReturnValue({
    totals: {
      totalInvested: TOTAL_INVESTED,
      totalCurrentValue: TOTAL_INVESTED + 50_000_00,
      totalProfit: 50_000_00,
      unresolved: 0,
      recordCount: 4,
      typesPresent: [InvestmentType.SIP, InvestmentType.FD],
      isLoading: false,
    },
    byType: new Map(),
    typesPresent: [InvestmentType.SIP, InvestmentType.FD],
    monthlyContribution: MONTHLY_CONTRIBUTION,
    isLoading: false,
  });
});

describe("the profile financial overview", () => {
  it("subtracts month-bounded income and expense summaries in integer paise", () => {
    render(<ProfilePage />);

    const month = todayAsMonth();
    const lastDay = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
    const monthQuery = { from: `${month}-01`, to: `${month}-${String(lastDay).padStart(2, "0")}` };
    const calls = mockUseRecordSummary.mock.calls;

    expect(calls).toHaveLength(4);
    expect(calls[0][1]).toBe(getIncomesSummary);
    expect(calls[0][2]).toEqual(monthQuery);
    expect(mockUseExpenseTotals).toHaveBeenCalledWith(0, monthQuery.from, monthQuery.to);
    expect(calls[0][2]).not.toBe(NO_FILTERS);

    expect(mockUseLoanTotals).toHaveBeenCalledTimes(1);
    expect(mockUseInvestmentOverview).toHaveBeenCalledTimes(1);

    expect(screen.getByTestId("profile-overview")).toBeInTheDocument();
    expect(tile("total-income")).toHaveTextContent(formatPaise(INCOME));
    expect(tile("total-expenses")).toHaveTextContent(formatPaise(EXPENSE));
    expect(tile("current-balance")).toHaveTextContent(formatPaise(BALANCE));
  });

  it("shows a dash, not zero, when the expenses cannot be read", () => {
    mockUseExpenseTotals.mockReturnValue({
      ...expenses,
      totalExpense: 0,
      recordCount: 0,
      error: "offline",
    });
    render(<ProfilePage />);

    expect(tile("total-expenses")).toHaveTextContent(formatPaise(null));
    expect(tile("current-balance")).toHaveTextContent(formatPaise(null));
  });

  it("surfaces unresolved imported loans in the borrowed tile", () => {
    render(<ProfilePage />);

    expect(tile("total-borrowed")).toHaveTextContent(formatPaise(TOTAL_PRINCIPAL));
    expect(tile("total-borrowed")).toHaveTextContent("2 could not be read");
    expect(tile("monthly-emi")).toHaveTextContent(formatPaise(45_000_00));
  });

  it("uses this month's contributions, not the all-time invested total", () => {
    render(<ProfilePage />);

    expect(tile("invested-this-month")).toHaveTextContent(formatPaise(MONTHLY_CONTRIBUTION));
    expect(tile("total-investment")).toHaveTextContent(formatPaise(TOTAL_INVESTED));
    expect(tile("invested-this-month")).not.toHaveTextContent(formatPaise(TOTAL_INVESTED));
  });

  it("keeps bills paid this month distinct from cards still outstanding", () => {
    render(<ProfilePage />);

    const month = todayAsMonth();
    const calls = mockUseRecordSummary.mock.calls;
    expect(calls[2][1]).toBe(getCardBillsSummary);
    expect(calls[2][2]).toEqual({ month });
    expect(calls[1][1]).toBe(getGoalsSummary);
    expect(calls[1][2]).toBe(NO_FILTERS);
    expect(calls[3][1]).toBe(getCardsSummary);
    expect(calls[3][2]).toBe(NO_FILTERS);

    expect(tile("credit-card-bills")).toHaveTextContent(formatPaise(CARDS_PAID));
    expect(tile("pending-dues")).toHaveTextContent(formatPaise(CARDS_OUTSTANDING));
    expect(tile("credit-card-bills")).not.toHaveTextContent(formatPaise(CARDS_OUTSTANDING));
    expect(tile("goal-progress")).toHaveTextContent("42%");
  });
});
