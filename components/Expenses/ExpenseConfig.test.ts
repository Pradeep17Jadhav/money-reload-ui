import { buildPayload, validateForm } from "@/helpers/recordForm";
import { buildExpenseFields, EXPENSE_FIELDS } from "@/components/Expenses/ExpenseConfig";
import { PAYMENT_MODE_OPTIONS } from "@/constants/records";

const WITH_LOAN = buildExpenseFields([], [], undefined, [], [{ value: "loan-1", label: "Gold loan" }]);

const MINIMAL_EXPENSE = {
  title: "Weekly groceries",
  amount: "2450",
  date: "2026-10-05",
  tag: "groceries:vegetables",
  paymentMode: "upi",
};

describe("expense fields", () => {
  it("files an expense under a tag, with no category", () => {
    expect(EXPENSE_FIELDS.find((field) => field.name === "tag")?.kind).toBe("tag");
    expect(EXPENSE_FIELDS.some((field) => field.name === "category")).toBe(false);
    expect(buildPayload(EXPENSE_FIELDS, MINIMAL_EXPENSE)).toMatchObject({
      tagId: "groceries",
      subtagId: "vegetables",
    });
  });

  it("offers NACH as a payment mode", () => {
    expect(PAYMENT_MODE_OPTIONS.map((option) => option.value)).toContain("nach");
  });

  it("accepts 0 as the interest of a loan payment", () => {
    const values = { ...MINIMAL_EXPENSE, loanId: "loan-1", interestAmount: "0" };

    expect(validateForm(WITH_LOAN, values).interestAmount).toBeUndefined();
    expect(buildPayload(WITH_LOAN, values)).toMatchObject({ interestAmount: 0 });
  });

  it("takes the tag from the loan once a payment names one", () => {
    const values = { ...MINIMAL_EXPENSE, loanId: "loan-1", interestAmount: "450" };
    const payload = buildPayload(WITH_LOAN, values);

    expect(payload).toMatchObject({ loanId: "loan-1", interestAmount: 45_000 });
    expect(payload.tagId).toBeUndefined();
    expect(validateForm(WITH_LOAN, values)).toEqual({});
  });

  it("asks for no interest without a loan", () => {
    expect(
      buildPayload(WITH_LOAN, { ...MINIMAL_EXPENSE, interestAmount: "450" }).interestAmount,
    ).toBeUndefined();
  });
});
