import { buildExpenseFields } from "@/components/Expenses/ExpenseConfig";
import { statementMonthOf } from "@/components/Cards/cardBillDates";
import { asUpiChoice } from "@/helpers/paymentAccounts";
import { buildUpdatePayload, getVisibleFields } from "@/helpers/recordForm";
import type { Card } from "@/types/FinanceTypes";

const cards = [
  { id: "credit", cardType: "credit", billGenerationDay: 15 },
  { id: "debit", cardType: "debit", billGenerationDay: null },
] as Card[];

const fields = buildExpenseFields([{ value: "bank-1", label: "HDFC" }], [], undefined, cards);

const names = (values: Record<string, string>) =>
  getVisibleFields(fields, values).map((field) => field.name);

describe("payment fields of an expense", () => {
  it.each([
    [{ paymentMode: "upi" }, true, true],
    [{ paymentMode: "neft" }, true, false],
    [{ paymentMode: "card", cardId: "debit" }, true, false],
    [{ paymentMode: "card", cardId: "credit" }, false, false],
    [{ paymentMode: "cash" }, false, false],
  ])("asks for what %o can carry", (values, bank, app) => {
    expect(names(values).includes("bankId")).toBe(bank);
    expect(names(values).includes("upiApp")).toBe(app);
  });

  it("says which bill a credit card expense goes on", () => {
    const card = fields.find((field) => field.name === "cardId");

    expect(card?.hint?.({ cardId: "credit", date: "2026-12-20" })).toContain("2027");
    expect(card?.hint?.({ cardId: "debit", date: "2026-12-20" })).toBeUndefined();
  });

  it("sends null for an account that is emptied", () => {
    const stored = { paymentMode: "upi", bankId: "bank-1", upiApp: "gpay" };

    expect(buildUpdatePayload(fields, stored, { ...stored, bankId: "" })).toEqual({ bankId: null });
  });

  it("reads an app-only mode as UPI with that app", () => {
    expect(asUpiChoice("phonepe", null)).toEqual({ mode: "upi", upiApp: "phonepe" });
    expect(asUpiChoice("neft", null)).toEqual({ mode: "neft", upiApp: "" });
  });

  it.each([
    ["2026-10-15", 15, "2026-10"],
    ["2026-10-16", 15, "2026-11"],
    ["2026-12-20", 15, "2027-01"],
    ["2026-02-28", 31, "2026-02"],
  ])("puts %s on a cycle of the %i on %s", (date, day, month) => {
    expect(statementMonthOf(date, day)).toBe(month);
  });
});
