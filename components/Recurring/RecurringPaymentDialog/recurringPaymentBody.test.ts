import { recurringPaymentBody } from "./recurringPaymentBody";

const UPI_CARD = "card-upi";
const upiCardIds = new Set([UPI_CARD]);
const base = {
  dueDate: "2026-12-10",
  amount: 150050,
  date: "2026-12-11",
  paymentMode: "neft",
  category: "housing",
  isEssential: true,
  notes: "",
};

describe("recurringPaymentBody", () => {
  it("sends the amount in integer paise, with the dates and account as typed", () => {
    expect(recurringPaymentBody({ ...base, bankId: "bank-1" }, { dueDate: base.dueDate, upiCardIds })).toEqual({
      dueDate: "2026-12-10",
      paymentDate: "2026-12-11",
      amount: 150050,
      paymentSource: "neft",
      category: "housing",
      isEssential: true,
      bankId: "bank-1",
    });
  });

  it("sends a UPI payment made on a credit card as that card, not as a bank", () => {
    const body = recurringPaymentBody(
      { ...base, paymentMode: "upi", upiApp: "gpay", bankId: UPI_CARD },
      { dueDate: base.dueDate, upiCardIds },
    );

    expect(body).toMatchObject({ cardId: UPI_CARD, upiApp: "gpay" });
    expect(body).not.toHaveProperty("bankId");
  });

  it("leaves out blank optional values", () => {
    const body = recurringPaymentBody({ ...base, bankId: "", cardId: "", upiApp: "", notes: "" }, {
      dueDate: base.dueDate,
      upiCardIds,
    });

    expect(body).not.toHaveProperty("bankId");
    expect(body).not.toHaveProperty("cardId");
    expect(body).not.toHaveProperty("upiApp");
    expect(body).not.toHaveProperty("notes");
  });

  it("leaves the amount out when the form has none", () => {
    expect(
      recurringPaymentBody({ ...base, amount: undefined, bankId: "bank-1" }, { dueDate: base.dueDate, upiCardIds }),
    ).not.toHaveProperty("amount");
  });

  it("sends a zero amount, which a no-payment item may take", () => {
    expect(
      recurringPaymentBody({ ...base, amount: 0, bankId: "bank-1" }, { dueDate: base.dueDate, upiCardIds }).amount,
    ).toBe(0);
  });
});
