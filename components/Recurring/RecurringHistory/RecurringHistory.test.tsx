import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAuth } from "@/contexts/authContext";
import RecurringHistory from "./RecurringHistory";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));

const show = (items: unknown[]) => {
  const authorisedRequest = jest.fn().mockResolvedValue({ items });
  (useAuth as unknown as jest.Mock).mockReturnValue({ authorisedRequest });
  render(<RecurringHistory itemId="item-1" />);

  return authorisedRequest;
};

const skippedCycle = {
  paymentId: null,
  dueDate: "2026-12-10",
  status: "skipped",
  amount: null,
  paidOn: null,
  paymentSource: null,
  bankName: null,
  cardTitle: null,
  upiApp: null,
  expenseId: null,
};
const paidCycle = {
  paymentId: "p1",
  dueDate: "2026-11-10",
  status: "done",
  amount: 49900,
  paidOn: "2026-11-12",
  paymentSource: "neft",
  bankName: "HDFC Bank",
  cardTitle: null,
  upiApp: null,
  expenseId: "e1",
};

it("lists what was paid and skipped, with how and from which account it was paid", async () => {
  const request = show([skippedCycle, paidCycle]);
  const [skipped, paid] = await screen.findAllByRole("listitem");

  expect(request).toHaveBeenCalledWith("/recurring-items/item-1/history");
  expect(skipped).toHaveTextContent("Skipped");
  expect(within(paid).getByText("₹499.00")).toBeInTheDocument();
  expect(paid).toHaveTextContent("Paid");
  expect(paid).toHaveTextContent("NEFT");
  expect(paid).toHaveTextContent("HDFC Bank");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("shows a few first and all on request", async () => {
  show(
    Array.from({ length: 8 }, (_, index) => ({
      ...skippedCycle,
      dueDate: `2026-0${index + 1}-10`,
    })),
  );
  expect(await screen.findAllByRole("listitem")).toHaveLength(5);
  await userEvent.click(screen.getByRole("button", { name: "Show all 8" }));
  expect(screen.getAllByRole("listitem")).toHaveLength(8);
});
