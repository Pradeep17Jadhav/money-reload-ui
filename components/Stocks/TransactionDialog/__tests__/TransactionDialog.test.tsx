import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TransactionDialog, {
  parseField,
} from "@/components/Stocks/TransactionDialog/TransactionDialog";

describe("parseField", () => {
  it("turns rupees into paise and checks counts, units and dates", () => {
    expect(
      parseField({ name: "p", label: "P", kind: "money" }, "1,234.5"),
    ).toEqual({
      value: 123_450,
    });
    expect(
      parseField({ name: "q", label: "Q", kind: "count", max: 5 }, "6").error,
    ).toBe("At most 5.");
    expect(
      parseField({ name: "u", label: "U", kind: "units" }, "12.3456").error,
    ).toBeDefined();
    expect(
      parseField({ name: "u", label: "U", kind: "units" }, "12.345"),
    ).toEqual({
      value: 12.345,
    });
    expect(
      parseField({ name: "d", label: "D", kind: "date" }, "2999-01-01").error,
    ).toBe("The date cannot be in the future.");
    expect(
      parseField({ name: "c", label: "C", kind: "money", optional: true }, " "),
    ).toEqual({});
  });
});

describe("TransactionDialog", () => {
  it("submits parsed values and shows server errors in the dialog", async () => {
    const onSubmit = jest
      .fn()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce(undefined);
    render(
      <TransactionDialog
        open
        title="Sell INFY"
        submitLabel="Record sale"
        fields={[
          {
            name: "date",
            label: "Sale date",
            kind: "date",
            initial: "2025-06-02",
          },
          { name: "quantity", label: "Shares sold", kind: "count", max: 10 },
          { name: "price", label: "Price", kind: "money" },
        ]}
        onClose={jest.fn()}
        onSubmit={onSubmit}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Record sale" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getAllByText("Required.")).toHaveLength(2);

    await userEvent.type(screen.getByTestId("field-quantity"), "4");
    await userEvent.type(screen.getByTestId("field-price"), "1500");
    await userEvent.click(screen.getByRole("button", { name: "Record sale" }));
    expect(onSubmit).toHaveBeenLastCalledWith({
      date: "2025-06-02",
      quantity: 4,
      price: 150_000,
    });
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Record sale" }));
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });
});
