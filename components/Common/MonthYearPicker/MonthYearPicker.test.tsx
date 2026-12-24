import { fireEvent, render, screen } from "@testing-library/react";
import MonthYearPicker from "./MonthYearPicker";

describe("MonthYearPicker", () => {
  it.each([
    [2026, 1, "Previous month", 2025, 12],
    [2026, 12, "Next month", 2027, 1],
    [2026, 6, "Next month", 2026, 7],
  ])("moves from %i-%i with %s", (year, month, name, nextYear, nextMonth) => {
    const onChange = jest.fn();
    render(<MonthYearPicker year={year} month={month} onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name }));

    expect(onChange).toHaveBeenCalledWith(nextYear, nextMonth);
  });

  it("shows the month it is on", () => {
    render(<MonthYearPicker year={2026} month={12} onChange={jest.fn()} />);

    expect(screen.getByText("Dec 2026")).toBeInTheDocument();
  });
});
