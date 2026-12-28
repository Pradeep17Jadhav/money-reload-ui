import { groupByType, typeTitle } from "@/components/Dues/dueHelpers";
import type { DueEntry } from "@/types/DueTypes";

const entry = (overrides: Partial<DueEntry>): DueEntry =>
  ({
    id: "e",
    source: "reminder",
    sourceId: "s",
    occurrence: "2026-03-05",
    date: "2026-03-05",
    time: null,
    title: "Item",
    subtitle: null,
    kind: "task",
    category: null,
    ownCategory: null,
    color: null,
    amount: null,
    paidAmount: null,
    status: "upcoming",
    doneOn: null,
    settledBy: null,
    recordId: null,
    frequency: null,
    notes: null,
    loanCalculationId: null,
    alerts: null,
    ...overrides,
  }) as DueEntry;

describe("typeTitle", () => {
  it("files each source under its heading", () => {
    expect(typeTitle(entry({ source: "loan_emi", kind: "bill" }))).toBe("Loan EMIs");
    expect(typeTitle(entry({ source: "fund_sip", kind: "bill" }))).toBe("RD / SIP installments");
    expect(typeTitle(entry({ source: "investment", kind: "bill" }))).toBe("RD / SIP installments");
    expect(typeTitle(entry({ source: "card_due", kind: "bill" }))).toBe("Card bills");
    expect(typeTitle(entry({ source: "expense", kind: "bill" }))).toBe("Recurring");
    expect(typeTitle(entry({ source: "reminder", kind: "task" }))).toBe("Tasks");
    expect(typeTitle(entry({ source: "reminder", kind: "event" }))).toBe("Events");
    expect(typeTitle(entry({ source: "reminder", kind: "bill" }))).toBe("Bills");
  });
});

describe("groupByType", () => {
  it("keeps the heading order and drops empty types", () => {
    const groups = groupByType([
      entry({ id: "1", kind: "event" }),
      entry({ id: "2", source: "loan_emi", kind: "bill" }),
      entry({ id: "3", kind: "task" }),
      entry({ id: "4", source: "fund_sip", kind: "bill" }),
    ]);

    expect(groups.map((group) => group.title)).toEqual([
      "Loan EMIs",
      "RD / SIP installments",
      "Tasks",
      "Events",
    ]);
    expect(groups[2].entries.map((item) => item.id)).toEqual(["3"]);
  });
});
