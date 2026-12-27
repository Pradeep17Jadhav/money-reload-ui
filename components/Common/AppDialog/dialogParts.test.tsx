import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DialogPreview from "./DialogPreview";
import MoreOptions from "./MoreOptions";
import QuickPicks from "./QuickPicks";

it("DialogPreview shows the name, the figure and the facts", () => {
  render(
    <DialogPreview
      icon={null}
      title="Rent"
      subtitle="Monthly"
      amount="₹100"
      facts={[{ label: "Due", value: "5 Jan" }]}
      testId="preview"
    />,
  );

  expect(screen.getByTestId("preview")).toHaveTextContent("RentMonthly₹100Due5 Jan");
});

it("QuickPicks marks the chosen one and reports the one that is pressed", async () => {
  const onPick = jest.fn();
  const options = [
    { key: "rent", label: "Rent" },
    { key: "gym", label: "Gym" },
  ];
  render(<QuickPicks label="Common items" options={options} value="rent" onPick={onPick} />);

  expect(screen.getByRole("button", { name: "Rent" })).toHaveAttribute("aria-pressed", "true");
  await userEvent.click(screen.getByRole("button", { name: "Gym" }));
  expect(onPick).toHaveBeenCalledWith("gym");
});

describe("MoreOptions", () => {
  const body = <input aria-label="Notes" />;

  it("is closed until it is pressed", async () => {
    render(<MoreOptions label="Notes and alerts">{body}</MoreOptions>);
    const button = screen.getByRole("button", { name: "Notes and alerts" });

    expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
  });

  it("opens by itself when something inside is wrong", () => {
    const { rerender } = render(<MoreOptions label="More">{body}</MoreOptions>);
    rerender(
      <MoreOptions label="More" hasError>
        {body}
      </MoreOptions>,
    );

    expect(screen.getByRole("button", { name: "More" })).toHaveAttribute("aria-expanded", "true");
  });
});
