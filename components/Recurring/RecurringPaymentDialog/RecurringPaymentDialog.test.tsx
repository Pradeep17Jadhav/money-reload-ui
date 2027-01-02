import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { todayAsDateOnly } from "@/helpers/dates";
import RecurringPaymentDialog from "./RecurringPaymentDialog";
import { createRecurringPayment } from "@/services/finance/recurring";
import { listBanks, listCards } from "@/services/finance/records";
import type { RecurringItem } from "@/types/FinanceTypes";

const authorisedRequest = jest.fn();

jest.mock("@/contexts/authContext", () => ({
  useAuth: () => ({ authorisedRequest, status: "authenticated", user: { id: "u1" } }),
}));
jest.mock("@/services/finance/recurring", () => ({
  ...jest.requireActual("@/services/finance/recurring"),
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

const item = {
  id: "item-1",
  title: "Rent",
  requiresPayment: true,
  fixedAmount: 2_000_000,
} as unknown as RecurringItem;

const renderDialog = () => {
  const onClose = jest.fn();
  const onPaid = jest.fn();
  render(
    <RecurringPaymentDialog
      item={item}
      dueDate="2027-01-10"
      expectedAmount={2_000_000}
      onClose={onClose}
      onPaid={onPaid}
    />,
  );

  return { onClose, onPaid };
};

describe("RecurringPaymentDialog", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest
      .mocked(listBanks)
      .mockResolvedValue(listOf([{ id: "b1", name: "HDFC Bank", accountLast4: "9876" }]) as never);
    jest.mocked(listCards).mockResolvedValue(listOf([]) as never);
  });

  it("opens with the expected amount and today as the date the money left", async () => {
    renderDialog();

    expect(await screen.findByTestId("field-amount")).toHaveValue(20000);
    expect(screen.getByTestId("field-date")).not.toHaveValue("");
  });

  it("records the payment in paise, for the cycle, paid in cash", async () => {
    const user = userEvent.setup();
    const payment = { id: "p1", expenseId: "e1" };
    jest.mocked(createRecurringPayment).mockResolvedValue(payment as never);
    const { onPaid, onClose } = renderDialog();
    await waitFor(() => expect(listBanks).toHaveBeenCalled());

    fireEvent.change(await screen.findByTestId("field-amount"), { target: { value: "1500.50" } });
    await pick(user, "field-category", /housing/i);
    await pick(user, "field-paymentMode", /^cash$/i);
    await user.click(screen.getByRole("button", { name: "mark as paid" }));

    await waitFor(() => expect(onPaid).toHaveBeenCalledWith(payment));
    expect(createRecurringPayment).toHaveBeenCalledWith(authorisedRequest, "item-1", {
      dueDate: "2027-01-10",
      paymentDate: todayAsDateOnly(),
      amount: 150050,
      paymentSource: "cash",
      category: "housing",
      isEssential: false,
    });
    expect(onClose).not.toHaveBeenCalled();
  });
});
