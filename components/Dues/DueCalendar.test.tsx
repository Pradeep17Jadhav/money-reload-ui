import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DueCalendar from "./DueCalendar";

const Page = () => {
  const [day, setDay] = useState<string | null>(null);

  return (
    <>
      <output>{day ?? "every day"}</output>
      <DueCalendar
        entries={[]}
        view="dots"
        selectedDay={day}
        onSelectDay={setDay}
        onMonthChange={() => {}}
      />
    </>
  );
};

it("chooses one day at a time, and none when the chosen day is pressed again", async () => {
  const user = userEvent.setup();
  render(<Page />);
  const dayButton = (number: string) => screen.getByRole("button", { name: new RegExp(`\\b${number} \\w+ \\d{4}`) });

  await user.click(dayButton("12"));
  expect(screen.getByRole("status")).toHaveTextContent(/-12$/);
  await user.click(dayButton("15"));
  expect(screen.getByRole("status")).toHaveTextContent(/-15$/);
  await user.click(dayButton("15"));
  expect(screen.getByRole("status")).toHaveTextContent("every day");
});
