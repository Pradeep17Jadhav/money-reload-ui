import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RecordPhoneList from "./RecordPhoneList";

const ITEMS = [
  { id: "1", name: "Milk" },
  { id: "2", name: "Petrol" },
];

const setup = () => {
  const onEdit = jest.fn();
  const onDelete = jest.fn();
  render(
    <RecordPhoneList
      items={ITEMS}
      getId={(item) => item.id}
      label="Expenses"
      testId="row"
      onEdit={onEdit}
      onDelete={onDelete}
      toRecord={(item) => ({
        icon: null,
        color: "#22a565",
        title: item.name,
        amount: "₹60",
        what: "Food",
        date: "2026-12-05",
        subtitle: "Paid in cash",
        details: [{ label: "Mode", value: "Cash" }],
      })}
    />,
  );

  return { onEdit, onDelete, user: userEvent.setup() };
};

it("lists every record with its figure and day", () => {
  setup();

  const rows = screen.getAllByTestId("row");
  expect(rows).toHaveLength(2);
  expect(rows[0]).toHaveTextContent(/Milk.*₹60.*Food.*05.*Dec/);
});

it.each([
  ["Edit", "onEdit"],
  ["Delete", "onDelete"],
] as const)("opens the details of a row, whose %s acts on that record", async (name, handler) => {
  const { user, ...handlers } = setup();

  await user.click(screen.getByRole("button", { name: /Petrol/ }));
  const dialog = await screen.findByRole("dialog");
  expect(dialog).toHaveTextContent("Paid in cash");
  expect(dialog).toHaveTextContent("Mode");
  await user.click(within(dialog).getByRole("button", { name: new RegExp(name, "i") }));

  expect(handlers[handler]).toHaveBeenCalledTimes(1);
  expect(handlers[handler]).toHaveBeenCalledWith(ITEMS[1]);
});
