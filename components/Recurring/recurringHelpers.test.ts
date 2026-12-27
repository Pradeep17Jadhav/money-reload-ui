import type { DueEntry } from "@/types/DueTypes";
import type { RecurringItem } from "@/types/FinanceTypes";
import { activeSections, entryOf, recurringTotals } from "./recurringHelpers";

const TODAY = "2026-12-27";

const item = (overrides: Partial<RecurringItem> = {}): RecurringItem =>
  ({
    id: "r1",
    title: "Rent",
    anchorDate: "2026-01-05",
    nextDueDate: "2027-01-05",
    dueState: "upcoming",
    frequency: "monthly",
    fixedAmount: 100_000,
    tagId: null,
    notes: null,
    status: "active",
    ...overrides,
  }) as RecurringItem;

const due = (date: string, overrides: Partial<DueEntry> = {}): DueEntry =>
  ({
    id: `recurring:r1:${date}`,
    source: "recurring",
    sourceId: "r1",
    date,
    status: "upcoming",
    color: "pink",
    ...overrides,
  }) as DueEntry;

describe("entryOf", () => {
  it("is the oldest overdue date, else the next one, and never the bill date", () => {
    const next = due("2027-01-05");
    const statement = due("2026-12-29", { source: "recurring_statement" });
    const overdue = [
      due("2026-11-05", { status: "overdue" }),
      due("2026-12-05", { status: "overdue" }),
    ];

    expect(entryOf(item(), [...overdue, statement, next], TODAY)).toBe(overdue[0]);
    expect(entryOf(item(), [statement, next], TODAY)).toBe(next);
  });

  it("comes from the item when Tasks does not look that far, or the item is paused", () => {
    const far = entryOf(item({ nextDueDate: "2027-06-05" }), [], TODAY);
    expect(far).toMatchObject({ date: "2027-06-05", occurrence: "2027-06-05", amount: 100_000 });

    const paid = due("2026-12-05", { status: "done" });
    expect(entryOf(item({ status: "paused" as never }), [paid], TODAY)).toMatchObject({
      date: "2027-01-05",
      status: "upcoming",
      color: "pink",
    });
  });
});

it("sorts the items by what needs attention first", () => {
  const sections = activeSections(
    [
      due("2027-02-05"),
      due("2026-12-30"),
      due(TODAY, { status: "done" }),
      due(TODAY),
      due("2026-12-05", { status: "overdue" }),
    ],
    TODAY,
  );

  expect(sections.map(({ title }) => title)).toEqual([
    "Overdue",
    "Today",
    "Next 7 days",
    "Later",
    "Settled this time",
  ]);
});

it("adds up the active items only, and counts the ones without a fixed amount", () => {
  expect(
    recurringTotals([
      item(),
      item({ frequency: "yearly" as never, fixedAmount: 120_000 }),
      item({ fixedAmount: null }),
      item({ status: "paused" as never }),
    ]),
  ).toEqual({ active: 3, variable: 1, monthly: 110_000, yearly: 1_320_000 });
});
