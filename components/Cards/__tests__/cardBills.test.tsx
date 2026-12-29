import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";

import CardBillDialog from "@/components/Cards/CardBillDialog/CardBillDialog";
import CardsPage from "@/components/Cards/CardsPage/CardsPage";

const card = (overrides: Record<string, unknown>) => ({
  id: "card-1",
  title: "Axis Ace",
  cardType: "credit",
  bankName: "Axis Bank",
  bankId: "bank-1",
  last4: "1234",
  maskedNumber: "**** **** **** 1234",
  expiryMonth: null,
  expiryYear: null,
  expiry: null,
  billGenerationDay: 25,
  billDueDay: 5,
  creditLimit: null,
  status: "active",
  notes: null,
  ...overrides,
});

let cards: ReturnType<typeof card>[] = [];
const sent: { path: string; body: Record<string, unknown> }[] = [];

const authorisedRequest = jest.fn(
  async (path: string, options?: { method?: string; body?: Record<string, unknown> }) => {
    if (options?.method && options.method !== "GET") {
      sent.push({ path, body: options.body ?? {} });
      return { bill: {} };
    }
    if (path.startsWith("/cards/summary")) {
      return { byCard: [], totalOutstanding: 0, totalCreditLimit: 0, creditCards: 1 };
    }
    if (path.startsWith("/cards/bills/summary")) {
      return { month: "2026-12", totalDue: 0, totalPaid: 0, totalPending: 0, totalOverdue: 0 };
    }
    if (path.endsWith("/statements")) {
      return { statements: [] };
    }
    const items = path.startsWith("/cards?") ? cards : [];
    return { items, meta: { total: items.length, page: 1, limit: 20, totalPages: 1 } };
  },
);

jest.mock("@/contexts/authContext", () => ({
  useAuth: () => ({ authorisedRequest }),
}));

jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const input = (testId: string): HTMLInputElement => {
  const element = screen.getByTestId(testId);

  return (element.matches("input") ? element : element.querySelector("input")) as HTMLInputElement;
};

const openForm = async () => {
  render(<CardsPage kind="credit" />);
  fireEvent.click(await screen.findByRole("button", { name: "Bills for Axis Ace" }));
  fireEvent.click(await screen.findByTestId("card-bills-add"));
  await screen.findByTestId("card-bill-dialog");
};

// A bill already paid at zero, as the server stores it: paid in full, dated, with no source.
const zeroPaidBill = {
  id: "bill-zero",
  cardId: "card-1",
  month: "2026-12",
  amount: 0,
  minimumDue: null,
  paymentType: "full_bill",
  totalOutstanding: null,
  paymentDate: "2026-12-10",
  paymentSource: null,
  bankId: null,
  upiApp: null,
  notes: null,
  settledByBillId: null,
};

const renderBillDialog = (bill: typeof zeroPaidBill) => {
  render(
    <CardBillDialog
      open
      card={card({}) as never}
      bill={bill as never}
      onClose={jest.fn()}
      onSaved={jest.fn()}
    />,
  );
};

beforeEach(() => {
  cards = [card({})];
  sent.length = 0;
});

describe("card faces", () => {
  it("uses the bank's colour, and the plain face for a bank it does not know", async () => {
    cards = [card({}), card({ id: "card-2", bankName: "My Village Bank" })];
    render(<CardsPage kind="credit" />);

    const [axis, unknown] = await screen.findAllByTestId("card-face");
    expect(axis.style.getPropertyValue("--card-accent")).toBe("#97144d");
    expect(unknown.style.getPropertyValue("--card-accent")).toBe("");
  });
});

describe("card bills", () => {
  it("adds an unpaid bill with only its amount", async () => {
    await openForm();
    fireEvent.change(input("card-bill-amount"), { target: { value: "10000" } });
    fireEvent.click(screen.getByTestId("card-bill-save"));

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0].path).toBe("/cards/card-1/bills");
    expect(sent[0].body).toMatchObject({
      amount: 1_000_000,
      paymentType: null,
      paymentDate: null,
      paymentSource: null,
    });
  });

  it("offers three payments and asks for the minimum when that was paid", async () => {
    await openForm();
    const dialog = within(screen.getByTestId("card-bill-dialog"));
    expect(dialog.getAllByRole("radio")).toHaveLength(4);

    fireEvent.change(input("card-bill-amount"), { target: { value: "10000" } });
    fireEvent.click(dialog.getByRole("radio", { name: /minimum amount/i }));
    fireEvent.click(screen.getByTestId("card-bill-save"));

    expect(await dialog.findByText("Enter the minimum amount due you paid.")).toBeInTheDocument();
    expect(sent).toHaveLength(0);
  });

  it("refuses a total outstanding below the bill", async () => {
    await openForm();
    const dialog = within(screen.getByTestId("card-bill-dialog"));
    fireEvent.change(input("card-bill-amount"), { target: { value: "10000" } });
    fireEvent.click(dialog.getByRole("radio", { name: /total outstanding/i }));
    fireEvent.change(input("card-bill-outstanding"), { target: { value: "9000" } });
    fireEvent.click(screen.getByTestId("card-bill-save"));

    expect(
      await dialog.findByText("This cannot be less than the bill amount."),
    ).toBeInTheDocument();
    expect(sent).toHaveLength(0);
  });

  it("saves a new zero bill as paid in full, with no source and no payment choice", async () => {
    await openForm();
    fireEvent.change(input("card-bill-amount"), { target: { value: "0" } });
    const dialog = within(screen.getByTestId("card-bill-dialog"));

    expect(dialog.getByTestId("card-bill-zero")).toBeInTheDocument();
    expect(dialog.queryByRole("radio")).toBeNull();
    expect(screen.queryByTestId("card-bill-payment-source")).toBeNull();
    fireEvent.click(screen.getByTestId("card-bill-save"));

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0].body).toMatchObject({
      amount: 0,
      paymentType: "full_bill",
      paymentDate: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      paymentSource: null,
      bankId: null,
      upiApp: null,
    });
  });

  it("saves an edited zero bill as paid, keeping the date it already has", async () => {
    renderBillDialog(zeroPaidBill);
    fireEvent.click(screen.getByTestId("card-bill-save"));

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0].path).toBe("/cards/card-1/bills/bill-zero");
    expect(sent[0].body).toMatchObject({
      amount: 0,
      paymentType: "full_bill",
      paymentDate: "2026-12-10",
      paymentSource: null,
    });
  });

  it("saves a bill changed from zero to a real amount as not paid", async () => {
    renderBillDialog(zeroPaidBill);
    fireEvent.change(input("card-bill-amount"), { target: { value: "500" } });
    const dialog = within(screen.getByTestId("card-bill-dialog"));

    expect(dialog.queryByTestId("card-bill-zero")).toBeNull();
    expect(dialog.getByRole("radio", { name: /not paid yet/i })).toBeChecked();
    fireEvent.click(screen.getByTestId("card-bill-save"));

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0].body).toMatchObject({
      amount: 50_000,
      paymentType: null,
      paymentDate: null,
      paymentSource: null,
    });
  });
});
