import { act, renderHook, waitFor } from "@testing-library/react";
import { useAuth } from "@/contexts/authContext";
import { useRecurringExpenses } from "@/components/Expenses/useRecurringExpenses";
import {
  Destination,
  ExpenseCategory,
  PaymentMode,
  RecurrenceFrequency,
} from "@/types/FinanceTypes";
import type { Expense } from "@/types/FinanceTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));

const mockUseAuth = useAuth as unknown as jest.Mock;

const MONTH = "2026-11";
const PATHS = {
  current: "/expenses?from=2026-11-01&to=2026-11-30&limit=100",
  oneMonth: "/expenses?from=2026-10-01&to=2026-10-31&limit=100",
  twoMonths: "/expenses?from=2026-09-01&to=2026-09-30&limit=100",
  threeMonths: "/expenses?from=2026-08-01&to=2026-08-31&limit=100",
  sixMonths: "/expenses?from=2026-05-01&to=2026-05-31&limit=100",
  twelveMonths: "/expenses?from=2025-11-01&to=2025-11-30&limit=100",
} as const;

type RequestOptions = { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown };

const expense = (overrides: Partial<Expense> = {}): Expense => ({
  id: "exp-1",
  title: "Rent",
  amount: 5_000_000,
  date: "2026-10-31",
  category: ExpenseCategory.HOUSING,
  installmentType: null,
  loanId: null,
  paymentMode: PaymentMode.UPI,
  bankId: null,
  cardId: null,
  destination: Destination.BANK_ACCOUNT,
  merchant: null,
  reason: null,
  reference: null,
  isEssential: true,
  isRecurring: true,
  recurrenceFrequency: RecurrenceFrequency.MONTHLY,
  notes: null,
  createdAt: "2026-10-31T00:00:00.000Z",
  updatedAt: "2026-10-31T00:00:00.000Z",
  deletedAt: null,
  ...overrides,
});

/** One monthly source on the 31st, one quarterly, one yearly whose copy is already present. */
const monthlySource = expense({ id: "source-monthly", title: "Rent", date: "2026-10-31" });
const quarterlySource = expense({
  id: "source-quarterly",
  title: "Insurance",
  amount: 1_200_000,
  date: "2026-08-20",
  category: ExpenseCategory.INSURANCE,
  paymentMode: PaymentMode.NACH,
  recurrenceFrequency: RecurrenceFrequency.QUARTERLY,
});
const yearlySource = expense({
  id: "source-yearly",
  title: "Annual subscription",
  amount: 400_000,
  date: "2025-11-12",
  category: ExpenseCategory.OTHER,
  destination: Destination.OTHER,
  recurrenceFrequency: RecurrenceFrequency.YEARLY,
});
const alreadyPresent = expense({
  id: "current-yearly",
  title: "Annual subscription",
  amount: 400_000,
  date: "2026-11-12",
  category: ExpenseCategory.OTHER,
  destination: Destination.OTHER,
  recurrenceFrequency: RecurrenceFrequency.YEARLY,
});
const linkedInstalment = expense({
  id: "source-linked",
  title: "Home EMI",
  amount: null,
  date: "2026-10-10",
  category: null,
  loanId: "loan-1",
});
const nonRecurring = expense({
  id: "source-one-off",
  title: "Dinner",
  amount: 250_000,
  date: "2026-10-05",
  isRecurring: false,
  recurrenceFrequency: null,
});

const createRequest = (byPath: Record<string, Expense[]>) =>
  jest.fn(async (path: string, options?: RequestOptions) => {
    if (options?.method === "POST") {
      return { id: "created" };
    }

    const items = byPath[path];
    if (!items) {
      throw new Error(`Unexpected request: ${path}`);
    }
    return { items };
  });

const postsTo = (request: jest.Mock) =>
  request.mock.calls.filter((call) => call[1]?.method === "POST");

type Props = {
  isListLoading: boolean;
  listError: string | null;
  onSeeded: () => void;
};

const initialProps = (overrides: Partial<Props> = {}): Props => ({
  isListLoading: false,
  listError: null,
  onSeeded: jest.fn(),
  ...overrides,
});

const renderWith = (props: Props) =>
  renderHook(
    ({ isListLoading, listError, onSeeded }: Props) =>
      useRecurringExpenses({ month: MONTH, isListLoading, listError, onSeeded }),
    { initialProps: props }
  );

const fullRequest = () =>
  createRequest({
    [PATHS.current]: [alreadyPresent],
    [PATHS.oneMonth]: [monthlySource, linkedInstalment, nonRecurring],
    [PATHS.twoMonths]: [],
    [PATHS.threeMonths]: [quarterlySource],
    [PATHS.sixMonths]: [],
    [PATHS.twelveMonths]: [yearlySource],
  });

beforeEach(() => {
  jest.clearAllMocks();
});

describe("carrying recurring expenses into the selected month", () => {
  it("clamps the day, keeps the frequency and skips rows with another source of truth", async () => {
    const request = fullRequest();
    mockUseAuth.mockReturnValue({ authorisedRequest: request });
    const props = initialProps();

    const { result } = renderWith(props);

    await waitFor(() => {
      expect(props.onSeeded).toHaveBeenCalledTimes(1);
    });

    // Current month plus the 1-, 3- and 12-month lookbacks are all read once.
    for (const path of Object.values(PATHS)) {
      expect(request).toHaveBeenCalledWith(path);
    }

    const posted = postsTo(request).map(([, options]) => options?.body);
    expect(posted).toHaveLength(2);
    expect(posted[0]).toEqual({
      title: "Rent",
      amount: 5_000_000,
      date: "2026-11-30",
      category: ExpenseCategory.HOUSING,
      paymentMode: PaymentMode.UPI,
      destination: Destination.BANK_ACCOUNT,
      isEssential: true,
      isRecurring: true,
      recurrenceFrequency: RecurrenceFrequency.MONTHLY,
    });
    expect(posted[1]).toEqual({
      title: "Insurance",
      amount: 1_200_000,
      date: "2026-11-20",
      category: ExpenseCategory.INSURANCE,
      paymentMode: PaymentMode.NACH,
      destination: Destination.BANK_ACCOUNT,
      isEssential: true,
      isRecurring: true,
      recurrenceFrequency: RecurrenceFrequency.QUARTERLY,
    });

    // The linked instalment, the one-off and the series already in this month are excluded.
    expect(posted.map((body) => (body as { title: string }).title).sort()).toEqual([
      "Insurance",
      "Rent",
    ]);
    expect(result.current.isSeeding).toBe(false);
    expect(props.onSeeded).toHaveBeenCalledTimes(1);
  });

  it("does not write a second batch after a rerender with unchanged fixtures", async () => {
    const request = fullRequest();
    mockUseAuth.mockReturnValue({ authorisedRequest: request });
    const props = initialProps();

    const { rerender } = renderWith(props);
    await waitFor(() => {
      expect(props.onSeeded).toHaveBeenCalledTimes(1);
    });
    expect(postsTo(request)).toHaveLength(2);

    // A fresh callback gives the effect a new dependency, so the ref guard is what holds here.
    rerender(initialProps());
    await act(async () => {
      await Promise.resolve();
    });

    expect(postsTo(request)).toHaveLength(2);
    expect(props.onSeeded).toHaveBeenCalledTimes(1);
  });

  it("makes no request at all when the month's list failed", async () => {
    const request = fullRequest();
    mockUseAuth.mockReturnValue({ authorisedRequest: request });
    const props = initialProps({ listError: "Could not read expenses" });

    renderWith(props);
    await act(async () => {
      await Promise.resolve();
    });

    expect(request).not.toHaveBeenCalled();
    expect(props.onSeeded).not.toHaveBeenCalled();
  });
});
