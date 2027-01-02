import type { DueEntry } from "@/types/DueTypes";
import {
  buildOverview,
  canComplete,
  canCompleteNow,
  dueLook,
  dueText,
  duesWindow,
  formatTime,
  upcomingSections,
} from "./dueHelpers";

const TODAY = "2026-12-27";

const entry = (overrides: Partial<DueEntry> = {}): DueEntry => ({
  id: `${overrides.source ?? "reminder"}:1:${overrides.date ?? TODAY}`,
  source: "reminder",
  sourceId: "1",
  occurrence: overrides.date ?? TODAY,
  date: TODAY,
  time: null,
  title: "Electricity",
  subtitle: null,
  kind: "bill",
  category: "electricity",
  color: null,
  amount: 100_000,
  paidAmount: null,
  status: "upcoming",
  doneOn: null,
  settledBy: null,
  recordId: null,
  frequency: null,
  notes: null,
  loanCalculationId: null,
  alerts: null,
  tagId: null,
  subtagId: null,
  ...overrides,
});

describe("duesWindow", () => {
  it("looks back and ahead around today, and only at the month otherwise", () => {
    expect(duesWindow("2026-12", TODAY)).toEqual({
      from: "2026-11-29",
      to: "2027-01-24",
      today: TODAY,
    });
    expect(duesWindow("2027-02", TODAY)).toEqual({
      from: "2027-02-01",
      to: "2027-02-28",
      today: TODAY,
    });
  });
});

describe("buildOverview", () => {
  it("counts a card bill once and leaves events and skipped entries out of the progress", () => {
    const overview = buildOverview(
      [
        entry({ date: "2026-11-20", status: "overdue", amount: 5_000 }),
        entry({ date: "2026-12-05", source: "card_statement", kind: "event", status: "done" }),
        entry({ date: "2026-12-10", status: "done", paidAmount: 90_000 }),
        entry({ date: "2026-12-11", status: "skipped" }),
        entry({ date: "2026-12-30", source: "card_due" }),
        entry({ date: "2027-01-05" }),
      ],
      "2026-12",
    );

    expect(overview.totals).toEqual({ upcoming: 100_000, overdue: 5_000, done: 90_000 });
    expect([overview.cleared, overview.countable]).toEqual([1, 2]);
    expect(overview.lists.upcoming).toHaveLength(2);
    expect(overview.lists.overdue).toHaveLength(1);
    expect(overview.month).toHaveLength(4);
  });

  it("lists 28 days ahead, and 28 days back for overdue and done", () => {
    const overview = buildOverview(
      [
        entry({ date: "2026-11-28", status: "overdue", amount: 1_000 }),
        entry({ date: "2026-11-29", status: "overdue", amount: 2_000 }),
        entry({ date: "2026-11-30", status: "done", paidAmount: 4_000 }),
        entry({ date: "2026-12-20", status: "done", paidAmount: 3_000 }),
        entry({ date: "2027-01-24" }),
        entry({ date: "2027-01-25" }),
      ],
      "2026-12",
      TODAY,
    );

    expect(overview.lists.overdue.map(({ date }) => date)).toEqual(["2026-11-29"]);
    expect(overview.lists.done.map(({ date }) => date)).toEqual(["2026-12-20", "2026-11-30"]);
    expect(overview.lists.upcoming.map(({ date }) => date)).toEqual(["2027-01-24"]);
    // Totals still cover every overdue entry.
    expect(overview.totals.overdue).toBe(3_000);
  });

  it("lists a weekly entry once and keeps every day of it on the calendar", () => {
    const weekly = ["2026-12-28", "2026-12-31"].map((date) => entry({ date, frequency: "weekly" }));
    const overview = buildOverview(weekly, "2026-12");

    expect(overview.lists.upcoming.map(({ date }) => date)).toEqual(["2026-12-28"]);
    expect(overview.month).toHaveLength(2);
  });
});

it("groups what is coming by how soon it is", () => {
  const sections = upcomingSections(
    [TODAY, "2026-12-28", "2027-01-03", "2027-01-04"].map((date) => entry({ date })),
    TODAY,
  );

  expect(sections.map(({ title, entries }) => [title, entries.length])).toEqual([
    ["Today", 1],
    ["Tomorrow", 1],
    ["In 7 days", 1],
    ["Next week", 1],
  ]);
});

it("says when it is due in words", () => {
  expect(dueText(entry(), TODAY)).toBe("Due today");
  expect(dueText(entry({ date: "2026-12-30" }), TODAY)).toBe("Due in 3 days");
  expect(dueText(entry({ date: "2026-12-26", status: "overdue" }), TODAY)).toBe("1 day late");
  expect(dueText(entry({ kind: "task", date: "2026-12-28" }), TODAY)).toBe("Tomorrow");
  expect(dueText(entry({ status: "done", doneOn: "2026-12-26" }), TODAY)).toBe(
    "Paid on 26 Dec 2026",
  );
  expect(formatTime("00:05")).toBe("12:05 AM");
  expect(formatTime("18:30")).toBe("6:30 PM");
});

it("names the instalments of an RD and a SIP, and pays a fund SIP from its day on", () => {
  const rd = entry({ source: "investment", category: "rd" });
  const fund = entry({ source: "fund_sip", category: "sip" });

  expect(dueLook(rd).label).toBe("RD instalment");
  expect(dueLook({ ...rd, category: "sip" }).label).toBe("SIP");
  expect(dueLook({ ...rd, kind: "event" }).label).toBe("Investment matures");
  expect(dueLook(fund).label).toBe("SIP");
  expect(dueLook({ ...fund, tagId: "tax", color: "red" })).toMatchObject({
    label: "SIP · Tax",
    color: "#ef4444",
  });
  expect(canCompleteNow(fund, TODAY)).toBe(true);
  expect(canCompleteNow({ ...fund, date: "2026-12-28" }, TODAY)).toBe(false);
});

it("lets a missed bill date be ticked, but not an event", () => {
  const passed = { kind: "event", status: "past" } as const;

  const statement = entry({ ...passed, source: "card_statement" });
  expect(dueText(statement, TODAY)).toBe("Bill generated");
  expect(canComplete(statement)).toBe(true);
  expect(canComplete(entry(passed))).toBe(false);
  expect(canComplete(entry({ status: "done" }))).toBe(false);
});
