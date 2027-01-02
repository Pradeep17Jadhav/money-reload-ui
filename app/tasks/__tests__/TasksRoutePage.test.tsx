import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { todayAsDateOnly } from "@/helpers/dates";
import TasksRoutePage from "../TasksRoutePage";
import { completeDue } from "@/services/finance/dues";
import { createRecurringPayment, getRecurringItem, removeRecurringPayment } from "@/services/finance/recurring";
import { listBanks, listCards } from "@/services/finance/records";
import type { DueEntry } from "@/types/DueTypes";

const authorisedRequest = jest.fn();
const refetch = jest.fn();
const today = todayAsDateOnly();

let dues: DueEntry[] = [];

jest.mock("@/contexts/authContext", () => ({
  useAuth: () => ({ authorisedRequest, status: "authenticated", user: { id: "u1" } }),
}));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock("@/hooks/Finance/useCachedRequest", () => ({
  useCachedRequest: () => ({
    data: dues,
    error: null,
    isLoading: false,
    isFetching: false,
    refetch,
    setData: jest.fn(),
  }),
}));
jest.mock("@/services/finance/dues", () => ({
  ...jest.requireActual("@/services/finance/dues"),
  listDues: jest.fn(),
  completeDue: jest.fn(),
}));
jest.mock("@/services/finance/recurring", () => ({
  ...jest.requireActual("@/services/finance/recurring"),
  getRecurringItem: jest.fn(),
  createRecurringPayment: jest.fn(),
  removeRecurringPayment: jest.fn(),
}));
jest.mock("@/services/finance/records", () => ({
  ...jest.requireActual("@/services/finance/records"),
  listBanks: jest.fn(),
  listCards: jest.fn(),
}));

const pick = async (user: ReturnType<typeof userEvent.setup>, testId: string, option: RegExp) => {
  await user.click(screen.getByTestId(testId));
  await user.click(await screen.findByRole("option", { name: option }));
};

const listOf = <T,>(items: T[]) => ({
  items,
  meta: { page: 1, limit: 100, total: items.length, totalPages: 1 },
});

const rent = {
  id: "recurring:item-1:2027-01-10",
  source: "recurring",
  sourceId: "item-1",
  occurrence: today,
  date: today,
  time: null,
  title: "Rent",
  subtitle: null,
  kind: "bill",
  category: null,
  ownCategory: null,
  color: null,
  amount: 2_000_000,
  paidAmount: null,
  status: "upcoming",
  doneOn: null,
  settledBy: null,
  recordId: null,
  frequency: "monthly",
  notes: null,
  loanCalculationId: null,
  alerts: null,
} as unknown as DueEntry;

describe("TasksRoutePage: recurring items", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    dues = [rent];
    jest
      .mocked(listBanks)
      .mockResolvedValue(listOf([{ id: "b1", name: "HDFC Bank", accountLast4: "9876" }]) as never);
    jest.mocked(listCards).mockResolvedValue(listOf([]) as never);
  });

  it("opens the payment dialog for an item that requires payment, and records it", async () => {
    const user = userEvent.setup();
    jest.mocked(getRecurringItem).mockResolvedValue({
      id: "item-1",
      title: "Rent",
      requiresPayment: true,
      fixedAmount: 2_000_000,
    } as never);
    jest.mocked(createRecurringPayment).mockResolvedValue({ id: "p1", expenseId: "e1" } as never);
    render(<TasksRoutePage />);

    fireEvent.click(screen.getByRole("button", { name: /Mark paid: Rent/ }));

    expect(await screen.findByRole("dialog")).toHaveTextContent("Mark Rent as paid");
    expect(completeDue).not.toHaveBeenCalled();

    await pick(user, "field-category", /housing/i);
    await pick(user, "field-paymentMode", /^cash$/i);
    await user.click(screen.getByRole("button", { name: "mark as paid" }));

    await waitFor(() =>
      expect(createRecurringPayment).toHaveBeenCalledWith(
        authorisedRequest,
        "item-1",
        expect.objectContaining({ dueDate: today, amount: 2_000_000, paymentSource: "cash" }),
      ),
    );
    expect(await screen.findByText(/Rent marked as paid/)).toBeInTheDocument();
    expect(refetch).toHaveBeenCalled();
  });

  it("marks an item that takes no payment done without a dialog", async () => {
    jest.mocked(getRecurringItem).mockResolvedValue({
      id: "item-1",
      title: "Rent",
      requiresPayment: false,
      fixedAmount: null,
    } as never);
    jest.mocked(completeDue).mockResolvedValue(undefined as never);
    render(<TasksRoutePage />);

    fireEvent.click(screen.getByRole("button", { name: /Mark paid: Rent/ }));

    await waitFor(() => expect(completeDue).toHaveBeenCalled());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(createRecurringPayment).not.toHaveBeenCalled();
    expect(removeRecurringPayment).not.toHaveBeenCalled();
  });
});
