import { alertsText, draftOf, readAlerts, reminderAlerts } from "./dueAlerts";

it("says the alerts in words", () => {
  expect(alertsText([{ value: 1, unit: "days" }])).toBe("1 day before");
  expect(
    alertsText([
      { value: 1, unit: "weeks" },
      { value: 3, unit: "hours" },
      { value: 0, unit: "hours" },
    ]),
  ).toBe("1 week, 3 hours before and when it is due");
});

it("reads what was typed, and names the row that is wrong", () => {
  const good = [draftOf({ value: 2, unit: "weeks" }), draftOf({ value: 0, unit: "hours" })];
  expect(readAlerts(good)).toEqual({
    alerts: [
      { value: 2, unit: "weeks" },
      { value: 0, unit: "hours" },
    ],
    errors: {},
  });

  const day = draftOf({ value: 1, unit: "days" });
  const same = draftOf({ value: 24, unit: "hours" });
  const empty = { ...draftOf({ value: 1, unit: "hours" }), value: "" };
  const far = draftOf({ value: 9, unit: "weeks" });
  expect(Object.keys(readAlerts([day, same, empty, far]).errors).map(Number)).toEqual([
    same.key,
    empty.key,
    far.key,
  ]);
});

it("shows the older single reminder as an alert", () => {
  expect(reminderAlerts("3_days")).toEqual([{ value: 3, unit: "days" }]);
  expect(reminderAlerts("never")).toEqual([]);
});
